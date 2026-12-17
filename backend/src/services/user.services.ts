
import { Types } from "mongoose";
import { uploadToCloudinary } from "../utils/cloudinary";

import { generateAccessAndRefreshToken } from "../utils/generateToken";
import { asyncHandler } from "../utils/asynHandler";
import { Category } from "../models/category.model";
import { ApiError } from "../utils/ApiError";
import { User } from "../models/user.model";
import { SubCategory } from "../models/subCategory.model";
import { Gig } from "../models/gig.model";
import { Order } from "../models/order.model";
import Review from "../models/review.model";
import Proposal from "../models/proposal.model";

interface LoginUserPayload {
    email: string;
    password: string;
}

const registerUserService = async (data: any, files: any) => {
  const { name, email, password, confirmPassword, role } = data;

  const allowedRoles = ["client", "provider"];

  if (!allowedRoles.includes(role)) {
    throw new ApiError(400, "Invalid role. Must be 'client' or 'provider'");
  }

  const normalizedRole = role;
  const uploadedFiles = (files || {}) as Record<string, Express.Multer.File[]>;
  if (
    [name, email, password, confirmPassword].some(
      (field) => typeof field === "string" && !field.trim(),
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  if (password !== confirmPassword) {
    throw new ApiError(400, "Password do not match");
  }
  const existedUser = await User.findOne({ email });

  if (existedUser) {
    throw new ApiError(400, "User already exists");
  }

  if (
    normalizedRole === "provider" &&
    (!uploadedFiles.avatar || !uploadedFiles.front || !uploadedFiles.back)
  ) {
    throw new ApiError(400, "All files are required");
  }

  const userId = new Types.ObjectId();
  let avatarUpload;
  let frontUpload;
  let backUpload;

  if (uploadedFiles.avatar?.[0]) {
    avatarUpload = await uploadToCloudinary(
      uploadedFiles.avatar[0],
      userId,
      "users/avatar",
    );
  }

  if (normalizedRole === "provider") {
    frontUpload = await uploadToCloudinary(
      uploadedFiles.front[0],
      userId,
      "users/identityCard/front",
    );
    backUpload = await uploadToCloudinary(
      uploadedFiles.back[0],
      userId,
      "users/identityCard/back",
    );
  }

  if (
    normalizedRole === "provider" &&
    (!avatarUpload || !frontUpload || !backUpload)
  ) {
    throw new ApiError(500, "Failed to get files data");
  }

  const user = await User.create({
    _id: userId,
    name,
    password,
    email,
    role: normalizedRole,
    avatar: avatarUpload,
    ...(normalizedRole === "provider"
      ? {
          identityCard: {
            front: frontUpload,
            back: backUpload,
          },
        }
      : {}),
  });

  return user;
};




 const loginUserService = async (data: LoginUserPayload) => {
 let {email,password} = data;

    email = email?.toLowerCase().trim();
    if([email,password].some(field => typeof field !== "string" || !field.trim())){
        throw new ApiError(400,"All fields are required");
    }
    const user = await User.findOne({email});

    if(!user){
        throw new ApiError(400,"Incorrect email or password");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);
    if(!isPasswordValid){
        throw new ApiError(400,"Incorrect email or password");
    }

    if(user.status !== "approved"){
        throw new ApiError(403,"Account not approved yet")
    }

    if(user.role === "admin"){
        throw new ApiError(401,"Incorrect email or password");
    }
    const {accessToken,refreshToken} = await generateAccessAndRefreshToken(user._id);
        console.log(refreshToken);

    const safeUser = await User.findById(user._id).select("-password -refreshToken -status")
    return{user:safeUser, accessToken,refreshToken};
}

const getAllCategoriesService = async() => {
   const allCategories = await Category.aggregate([
      {
         $lookup:{
            from:"subcategories",
            localField:"_id",
            foreignField:"category",
            as:"subCategories"
         }
      }
   ]);
   return {allCategories}
}


 const getClientProfileService = async (clientId: string) => {
  // 1. Find client
  const client = await User.findOne({
    _id: clientId,
    role: "client",
  })
    .select("name avatar createdAt")
    .lean();

  if (!client) {
    throw new ApiError(404, "Client not found");
  }

  // 2. Calculate client statistics
  const statsResult = await Order.aggregate([
    {
      $match: {
        client: client._id,
      },
    },
    {
      $group: {
        _id: null,

        totalOrders: {
          $sum: 1,
        },

        completedOrders: {
          $sum: {
            $cond: [
              { $eq: ["$status", "completed"] },
              1,
              0,
            ],
          },
        },

        cancelledOrders: {
          $sum: {
            $cond: [
              { $eq: ["$status", "cancelled"] },
              1,
              0,
            ],
          },
        },

        totalSpent: {
          $sum: {
            $cond: [
              { $eq: ["$status", "completed"] },
              "$price",
              0,
            ],
          },
        },
      },
    },
  ]);

  // 3. Default statistics when client has no orders
  const stats = statsResult[0] ?? {
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalSpent: 0,
  };

  // 4. Return public client information
  return {
    client,
    stats: {
      totalOrders: stats.totalOrders,
      completedOrders: stats.completedOrders,
      cancelledOrders: stats.cancelledOrders,
      totalSpent: stats.totalSpent,
    },
  };
};


 const getProviderProfileService = async (providerId: string) => {
  // 1. Validate provider ID
  if (!Types.ObjectId.isValid(providerId)) {
    throw new ApiError(400, "Invalid provider ID");
  }

  // 2. Find provider
  const provider = await User.findOne({
    _id: providerId,
    role: "provider",
  })
    .select("name avatar createdAt")
    .lean();

  if (!provider) {
    throw new ApiError(404, "Provider not found");
  }

  // 3. Fetch gigs, order statistics and review statistics
  const [gigs, orderStats, reviewStats] = await Promise.all([
    // Published gigs
    Gig.find({
      provider: provider._id,
      status: "published",
    })
      .select(
        "title description images location status rating totalOrders totalReviews category subCategory startingPrice tags createdAt",
      )
      .populate("category", "name slug")
      .populate("subCategory", "name slug")
      .sort({ createdAt: -1 })
      .lean(),

    // Order statistics
    Order.aggregate([
      {
        $match: {
          provider: provider._id,
        },
      },
      {
        $group: {
          _id: null,

          totalOrders: {
            $sum: 1,
          },

          completedOrders: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
            },
          },

          cancelledOrders: {
            $sum: {
              $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0],
            },
          },

          totalEarnings: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, "$price", 0],
            },
          },
        },
      },
    ]),

    // Review statistics
    Review.aggregate([
      {
        $match: {
          provider: provider._id,
        },
      },
      {
        $group: {
          _id: null,

          averageRating: {
            $avg: "$rating",
          },

          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]),
  ]);

  // 4. Handle empty aggregation results
  const orders = orderStats[0] ?? {
    totalOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalEarnings: 0,
  };

  const reviews = reviewStats[0] ?? {
    averageRating: 0,
    totalReviews: 0,
  };
  const totalGigs = await Gig.countDocuments({ provider: providerId });
  // 5. Return complete provider profile
  return {
    ...provider,

    gigs,

    stats: {
      totalOrders: orders.totalOrders,
      completedOrders: orders.completedOrders,
      cancelledOrders: orders.cancelledOrders,
      totalEarnings: orders.totalEarnings,
      averageRating: Number(reviews.averageRating.toFixed(1)),
      totalGigs,
      totalReviews: reviews.totalReviews,
    },
  };
};


 const getClientDashboardService = async (
  clientId: Types.ObjectId,
) => {
  // 1. Validate client ID
  if (!Types.ObjectId.isValid(clientId)) {
    throw new ApiError(400, "Invalid client ID");
  }

  // 2. Verify client exists
  const client = await User.findOne({
    _id: clientId,
    role: "client",
  })
    .select("_id")
    .lean();

  if (!client) {
    throw new ApiError(404, "Client not found");
  }

  // 3. Calculate the last six months (Pakistan time)
  const now = new Date();

  // Convert current time to Pakistan time (UTC + 5)
  const pakistanTime = new Date(
    now.getTime() + 5 * 60 * 60 * 1000,
  );

  const currentYear = pakistanTime.getUTCFullYear();
  const currentMonth = pakistanTime.getUTCMonth();

  // First day of the month, five months ago
  const startMonth = new Date(
    Date.UTC(currentYear, currentMonth - 5, 1),
  );

  // Convert Pakistan midnight to UTC
  const startDate = new Date(
    startMonth.getTime() - 5 * 60 * 60 * 1000,
  );

  // First day of next month
  const endMonth = new Date(
    Date.UTC(currentYear, currentMonth + 1, 1),
  );

  const endDate = new Date(
    endMonth.getTime() - 5 * 60 * 60 * 1000,
  );

  // 4. Generate all six month keys
  const months: string[] = [];

  for (let i = 0; i < 6; i++) {
    const date = new Date(
      Date.UTC(currentYear, currentMonth - 5 + i, 1),
    );

    const year = date.getUTCFullYear();
    const month = String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0");

    months.push(`${year}-${month}`);
  }

  // 5. Fetch dashboard data concurrently
  const [statsResult, recentOrders, monthlyResult] =
    await Promise.all([
      // Overall dashboard statistics
      Order.aggregate([
        {
          $match: {
            client: client._id,
          },
        },
        {
          $group: {
            _id: null,

            totalOrders: {
              $sum: 1,
            },

            activeOrders: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      [
                        "pending",
                        "in_progress",
                        "delivered",
                        "revision",
                      ],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },

            completedOrders: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "completed"] },
                  1,
                  0,
                ],
              },
            },

            totalSpent: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "completed"] },
                  "$price",
                  0,
                ],
              },
            },
          },
        },
      ]),

      // Latest five orders
      Order.find({
        client: client._id,
      })
        .select("title orderNumber status price createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),

      // Monthly order and spending statistics
      Order.aggregate([
        {
          $match: {
            client: client._id,
            createdAt: {
              $gte: startDate,
              $lt: endDate,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: "Asia/Karachi",
              },
            },

            totalOrders: {
              $sum: 1,
            },

            totalSpent: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "completed"] },
                  "$price",
                  0,
                ],
              },
            },
          },
        },
        {
          $sort: {
            _id: 1,
          },
        },
      ]),
    ]);

  // 6. Default statistics if client has no orders
  const stats = statsResult[0] ?? {
    totalOrders: 0,
    activeOrders: 0,
    completedOrders: 0,
    totalSpent: 0,
  };

  // 7. Map monthly results and include months with zero orders
  const monthlyStats = months.map((month) => {
    const result = monthlyResult.find(
      (item) => item._id === month,
    );

    return {
      month,
      totalOrders: result?.totalOrders ?? 0,
      totalSpent: result?.totalSpent ?? 0,
    };
  });

  // 8. Return dashboard data
  return {
    stats: {
      totalOrders: stats.totalOrders,
      activeOrders: stats.activeOrders,
      completedOrders: stats.completedOrders,
      totalSpent: stats.totalSpent,
    },

    recentOrders,

    monthlyStats,
  };
};


export const getProviderDashboardService = async (
  providerId: Types.ObjectId,
) => {
  // 1. Validate provider ID
  if (!Types.ObjectId.isValid(providerId)) {
    throw new ApiError(400, "Invalid provider ID");
  }

  // 2. Verify provider exists
  const provider = await User.findOne({
    _id: providerId,
    role: "provider",
  })
    .select("_id")
    .lean();

  if (!provider) {
    throw new ApiError(404, "Provider not found");
  }

  // 3. Calculate the last six months (Pakistan time)
  const now = new Date();

  const pakistanTime = new Date(
    now.getTime() + 5 * 60 * 60 * 1000,
  );

  const currentYear = pakistanTime.getUTCFullYear();
  const currentMonth = pakistanTime.getUTCMonth();

  const startMonth = new Date(
    Date.UTC(currentYear, currentMonth - 5, 1),
  );

  const startDate = new Date(
    startMonth.getTime() - 5 * 60 * 60 * 1000,
  );

  const endMonth = new Date(
    Date.UTC(currentYear, currentMonth + 1, 1),
  );

  const endDate = new Date(
    endMonth.getTime() - 5 * 60 * 60 * 1000,
  );

  // 4. Generate six month keys
  const months: string[] = [];

  for (let i = 0; i < 6; i++) {
    const date = new Date(
      Date.UTC(currentYear, currentMonth - 5 + i, 1),
    );

    const year = date.getUTCFullYear();

    const month = String(
      date.getUTCMonth() + 1,
    ).padStart(2, "0");

    months.push(`${year}-${month}`);
  }

  // 5. Fetch dashboard data concurrently
  const [
    totalGigs,
    orderStatsResult,
    reviewStatsResult,
    recentOrders,
    recentProposals,
    monthlyResult,
  ] = await Promise.all([

    // Published gigs count
    Gig.countDocuments({
      provider: provider._id,
      status: "published",
    }),

    // Overall order statistics
    Order.aggregate([
      {
        $match: {
          provider: provider._id,
        },
      },
      {
        $group: {
          _id: null,

          totalOrders: {
            $sum: 1,
          },

          activeOrders: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    [
                      "pending",
                      "in_progress",
                      "delivered",
                      "revision",
                    ],
                  ],
                },
                1,
                0,
              ],
            },
          },

          completedOrders: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                1,
                0,
              ],
            },
          },

          totalEarnings: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                "$price",
                0,
              ],
            },
          },
        },
      },
    ]),

    // Review statistics
    Review.aggregate([
      {
        $match: {
          provider: provider._id,
        },
      },
      {
        $group: {
          _id: null,

          averageRating: {
            $avg: "$rating",
          },

          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]),

    // Latest five orders
    Order.find({
      provider: provider._id,
    })
      .select("title orderNumber status price createdAt")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Latest five proposals
    Proposal.find({
      provider: provider._id,
    })
      .select(
        "job status proposedBudget budgetType estimatedDuration createdAt",
      )
      .populate("job", "title")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),

    // Monthly order activity and earnings
    Order.aggregate([
      {
        $match: {
          provider: provider._id,
          createdAt: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: "Asia/Karachi",
            },
          },

          totalOrders: {
            $sum: 1,
          },

          totalEarnings: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                "$price",
                0,
              ],
            },
          },
        },
      },
      {
        $sort: {
          _id: 1,
        },
      },
    ]),
  ]);

  // 6. Default values when no orders exist
  const orders = orderStatsResult[0] ?? {
    totalOrders: 0,
    activeOrders: 0,
    completedOrders: 0,
    totalEarnings: 0,
  };

  // 7. Default values when no reviews exist
  const reviews = reviewStatsResult[0] ?? {
    averageRating: 0,
    totalReviews: 0,
  };

  // 8. Fill missing months with zero values
  const monthlyStats = months.map((month) => {
    const result = monthlyResult.find(
      (item) => item._id === month,
    );

    return {
      month,
      totalOrders: result?.totalOrders ?? 0,
      totalEarnings: result?.totalEarnings ?? 0,
    };
  });

  // 9. Return provider dashboard
  return {
    stats: {
      totalGigs,
      totalOrders: orders.totalOrders,
      activeOrders: orders.activeOrders,
      completedOrders: orders.completedOrders,
      totalEarnings: orders.totalEarnings,
      averageRating: Number(
        reviews.averageRating.toFixed(1),
      ),
      totalReviews: reviews.totalReviews,
    },

    recentOrders,

    recentProposals,

    monthlyStats,
  };
};


export {registerUserService,loginUserService,getAllCategoriesService,getClientProfileService,getProviderProfileService,getClientDashboardService};