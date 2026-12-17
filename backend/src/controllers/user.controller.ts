import { Request, Response } from "express";
import { getClientDashboardService, getClientProfileService, getProviderDashboardService, getProviderProfileService, loginUserService, registerUserService } from "../services/user.services";
import { ApiResponse } from "../utils/ApiRespose";
import { asyncHandler } from "../utils/asynHandler";
import { cookieOptions } from "../utils/cookieOptions";
import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError";


const registerUser = asyncHandler(async(req,res) => {
  
    await registerUserService(req.body,req.files);
    return res
    .status(200)
    .json( new ApiResponse(201,{},"User created successfully"))

} )

const loginUser = asyncHandler(async(req,res) => {
   const {user,accessToken,refreshToken} = await loginUserService(req.body);
    res
    .status(200)
    .cookie("accessToken",accessToken,cookieOptions)
    .cookie("refreshToken",refreshToken,cookieOptions)
    .json( new ApiResponse(200,{user,accessToken},"User login successfully"));

})



 const getProviderProfileController = asyncHandler(
  async (req: Request<{providerId:string;}>, res: Response) => {
    const { providerId } = req.params;

    // Validate provider ID
    if (!mongoose.Types.ObjectId.isValid(providerId)) {
      throw new ApiError(400, "Invalid provider ID");
    }

    // Call service
    const provider = await getProviderProfileService(providerId);

    // Check whether provider exists
    if (!provider) {
      throw new ApiError(404, "Provider not found");
    }

    return res
      .status(200)
      .json(
        new ApiResponse(
          200,
          provider,
          "Provider profile fetched successfully"
        )
      );
  }
);

 const getClientProfileController = asyncHandler(
  async (req: Request<{clientId:string;}>, res: Response) => {
    const { clientId } = req.params;

    const result = await getClientProfileService(clientId);

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Client profile fetched successfully",
      ),
    );
  },
);
 const getClientDashboardController = asyncHandler(
  async (req: Request, res: Response) => {
    const clientId = req.user._id;

    const result = await getClientDashboardService(clientId);

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Client dashboard fetched successfully",
      ),
    );
  },
);


 const getProviderDashboardController = asyncHandler(
  async (req: Request, res: Response) => {
    const providerId = req.user._id;

    const result = await getProviderDashboardService(
      providerId,
    );

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Provider dashboard fetched successfully",
      ),
    );
  },
);

export {registerUser,loginUser,getProviderProfileController,getClientProfileController,getClientDashboardController,getProviderDashboardController}