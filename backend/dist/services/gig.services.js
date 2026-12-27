"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGigNamesByProviderIdService = exports.getGigDetailsByGigIdService = exports.getProviderGigInfoService = exports.providerDashboardStatsService = exports.gigUpdateService = exports.getAllGigsByCategoryService = exports.getAllMyGigService = exports.deleteGigService = exports.createGigService = void 0;
const ApiError_1 = require("../utils/ApiError");
const cloudinary_1 = require("../utils/cloudinary");
const subCategory_model_1 = require("../models/subCategory.model");
const gig_model_1 = require("../models/gig.model");
const order_model_1 = require("../models/order.model");
const message_model_1 = require("../models/message.model");
const review_model_1 = __importDefault(require("../models/review.model"));
const embedding_1 = require("../utils/embedding");
const createGigService = (data, images, avatar, userId) => __awaiter(void 0, void 0, void 0, function* () {
    let { title, description, location, status, targetSlots, category, subCategory, startingPrice, tags } = data;
    let parsedTags = [];
    if (tags) {
        parsedTags = JSON.parse(tags);
    }
    let price;
    if (startingPrice != undefined) {
        if (Number(startingPrice) <= 0) {
            throw new ApiError_1.ApiError(400, "Starting price must be greater than 0");
        }
        price = Number(startingPrice);
    }
    const totalGigs = yield gig_model_1.Gig.countDocuments({ provider: userId });
    if (totalGigs >= 2) {
        throw new ApiError_1.ApiError(400, "You already has two Gigs. More than 2 gigs are not allowed");
    }
    //Parse the incoming target slots array (e.g 0 ,2)
    const slotsToAssign = targetSlots
        ? typeof targetSlots == "string"
            ? JSON.parse(targetSlots)
            : targetSlots
        : [];
    const parsedLocation = JSON.parse(location);
    const hasValidText = [title, description, status, location].every((d) => typeof d === "string" && d.trim().length > 0);
    if (!hasValidText) {
        throw new ApiError_1.ApiError(400, "All fields (title, description, status,starting price and location) are required");
    }
    if (!parsedLocation.lng ||
        !parsedLocation.lat ||
        !parsedLocation.city ||
        !parsedLocation.locationName) {
        throw new ApiError_1.ApiError(400, "All Location fields are required");
    }
    //    Uploaded Images
    let uploadedImagesToCloudinary = [];
    let fixedLocation = {
        type: "Point",
        locationName: parsedLocation.locationName,
        city: parsedLocation.city,
        coordinates: [Number(parsedLocation.lng), Number(parsedLocation.lat)]
    };
    if (images && images.length > 0) {
        const uploadedImagesPromises = images.map((file, arrayIndex) => __awaiter(void 0, void 0, void 0, function* () {
            const targetSlot = slotsToAssign[arrayIndex];
            if (targetSlot == undefined) {
                throw new ApiError_1.ApiError(400, `Missing slot assignment for file at index ${arrayIndex}`);
            }
            const result = yield (0, cloudinary_1.uploadToCloudinary)(file, userId, "gig/images");
            return {
                url: result === null || result === void 0 ? void 0 : result.url,
                public_id: result === null || result === void 0 ? void 0 : result.public_id,
                slot: targetSlot,
            };
        }));
        uploadedImagesToCloudinary = (yield Promise.all(uploadedImagesPromises))
            .filter((img) => img.url !== undefined && img.public_id !== undefined)
            .sort((a, b) => a.slot - b.slot);
    }
    let avatarUpload;
    if (avatar && avatar.length > 0) {
        avatarUpload = yield (0, cloudinary_1.uploadToCloudinary)(avatar[0], userId, "gig/avatar");
    }
    // Prepare text for semantic embedding
    const embeddingText = `
  Gig Title: ${title}
  Description: ${description}
  Category: ${category}
  Subcategory: ${subCategory}
  Tags: ${parsedTags.join(", ")}
`;
    // Generate embedding vector
    const embeddings = yield (0, embedding_1.generateEmbedding)(embeddingText);
    if (embeddings.length === 0) {
        throw new ApiError_1.ApiError(500, "Failed to generate embeddings");
    }
    const gig = yield gig_model_1.Gig.create({
        avatar: avatarUpload,
        provider: userId,
        title,
        description,
        status,
        location: fixedLocation,
        images: uploadedImagesToCloudinary,
        category,
        subCategory,
        tags: parsedTags,
        startingPrice: price,
        embeddings: embeddings
    });
    return { gig };
});
exports.createGigService = createGigService;
const deleteGigService = (gigId) => __awaiter(void 0, void 0, void 0, function* () {
    const gig = yield gig_model_1.Gig.findById(gigId);
    if (!gig) {
        throw new ApiError_1.ApiError(404, "Gig not found");
    }
    yield gig.deleteOne();
    return;
});
exports.deleteGigService = deleteGigService;
const getAllGigsByCategoryService = (slug) => __awaiter(void 0, void 0, void 0, function* () {
    const subCategoryId = yield subCategory_model_1.SubCategory.findOne({ slug });
    if (!subCategoryId) {
        throw new ApiError_1.ApiError(400, "Category not found");
    }
    const gigs = yield gig_model_1.Gig.find({ subCategory: subCategoryId._id }).populate("provider", "name").populate("subCategory", "name");
    //    console.log("Here is gigs: ",gigs[0].location.coordinates)
    // const coordinates = gigs[0].location.coordinates
    //    const {fullAddress,city} = await getPlaceName(coordinates[1],coordinates[0]);
    return { gigs };
});
exports.getAllGigsByCategoryService = getAllGigsByCategoryService;
const getAllMyGigService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const gigs = yield gig_model_1.Gig.find({ provider: providerId });
    if (gigs.length === 0) {
        throw new ApiError_1.ApiError(400, "No gigs found");
    }
    return { gigs };
});
exports.getAllMyGigService = getAllMyGigService;
const getProviderGigInfoService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    console.log("Here is providerId: ", providerId);
    const totalGigs = yield gig_model_1.Gig.countDocuments({
        provider: providerId
    });
    const gigs = yield gig_model_1.Gig.find({ provider: providerId }).populate("provider", "name").sort({ createdAt: -1 });
    const hasGigs = totalGigs > 0;
    return { totalGigs, hasGigs, gigs };
});
exports.getProviderGigInfoService = getProviderGigInfoService;
const getGigDetailsByGigIdService = (gigId) => __awaiter(void 0, void 0, void 0, function* () {
    const gig = yield gig_model_1.Gig.findById(gigId).populate("provider", "name").populate("category", "name").populate("subCategory", "name");
    if (!gig) {
        throw new ApiError_1.ApiError(404, "Gig not found");
    }
    return { gig };
});
exports.getGigDetailsByGigIdService = getGigDetailsByGigIdService;
const providerDashboardStatsService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const totalGigs = yield gig_model_1.Gig.countDocuments({ provider: providerId });
    const activeOrders = yield order_model_1.Order.countDocuments({
        provider: providerId,
        status: { $in: ["pending", "in_progress"] }
    });
    const completedOrders = yield order_model_1.Order.countDocuments({
        provider: providerId,
        status: "completed"
    });
    // Total earnings by all gigs
    const orders = yield order_model_1.Order.find({
        provider: providerId,
        status: "completed"
    });
    const totalEarnings = orders.reduce((acc, order) => {
        return acc + order.price;
    }, 0);
    const ratings = yield review_model_1.default.find({ provider: providerId });
    const totalRating = ratings.reduce((acc, rating) => {
        return acc + rating.rating;
    }, 0);
    const reviews = ratings.length;
    const averageRating = reviews > 0 ? totalRating / reviews : 0; // if review is 0 then 0 /0 Nan
    const unreadMessages = yield message_model_1.Message.countDocuments({
        receiver: providerId,
        isRead: false
    });
    const draftGigs = yield gig_model_1.Gig.countDocuments({
        status: "draft"
    });
    const publishedGigs = yield gig_model_1.Gig.countDocuments({
        status: "published"
    });
    return {
        totalGigs,
        activeOrders,
        completedOrders,
        totalEarnings,
        averageRating,
        unreadMessages
    };
});
exports.providerDashboardStatsService = providerDashboardStatsService;
const gigUpdateService = (data, files, providerId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    let { title, description, location, status, targetSlots } = data;
    //Array of slot of images
    const slotsToUpdate = targetSlots
        ? typeof targetSlots === "string"
            ? JSON.parse(targetSlots)
            : targetSlots
        : undefined;
    //Checking if anything update for text
    const hasTextUpdate = [title, description, status].some((field) => typeof field === "string" && field.trim().length > 0);
    //Checking does files are coming from frontend
    const hasFiles = files && files.length > 0;
    //Checking if nothing to update
    if (!hasTextUpdate && !location && !hasFiles) {
        throw new ApiError_1.ApiError(400, "Nothing to update");
    }
    let uploadImages = [];
    const updatedFields = {};
    let parsedLocation;
    const gigExist = yield gig_model_1.Gig.findById(providerId);
    if (!gigExist) {
        throw new ApiError_1.ApiError(404, "Gig deos not exist");
    }
    // The images that already exists in database
    let currentImages = [...(gigExist.images || [])];
    if (files && files.length > 0) {
        const mappedReturn = files.map((file, arrayIndex) => __awaiter(void 0, void 0, void 0, function* () {
            const targetSlot = slotsToUpdate[arrayIndex];
            if (targetSlot == undefined) {
                throw new ApiError_1.ApiError(400, `Missing target slots for file at index ${arrayIndex}`);
            }
            const found = currentImages.find((c) => c.slot === targetSlot);
            if (found) {
                yield (0, cloudinary_1.deleteFromCloudinary)(found.public_id);
            }
            const result = yield (0, cloudinary_1.uploadToCloudinary)(file, userId, "gig/images");
            return {
                url: result === null || result === void 0 ? void 0 : result.url,
                public_id: result === null || result === void 0 ? void 0 : result.public_id,
                slot: targetSlot,
            };
        }));
        uploadImages = yield Promise.all(mappedReturn);
        for (const newImg of uploadImages) {
            // Drop old image which matched the updated image slot
            currentImages = currentImages.filter((img) => img.slot != newImg.slot);
            // Push new Img to currentImages
            currentImages.push(newImg);
        }
        updatedFields.images = currentImages.sort((a, b) => a.slot - b.slot);
    }
    if (location) {
        try {
            parsedLocation =
                typeof location == "string" ? JSON.parse(location) : location;
            location = {
                type: "Point",
                coordinates: [Number(parsedLocation.lng), Number(parsedLocation.lat)],
            };
        }
        catch (error) {
            throw new ApiError_1.ApiError(400, "Invalid location format");
        }
    }
    if (title)
        updatedFields.title = title;
    if (description)
        updatedFields.description = description;
    if (status)
        updatedFields.status = status;
    if (location)
        updatedFields.location = location;
    const gig = yield gig_model_1.Gig.findByIdAndUpdate(providerId, {
        $set: updatedFields,
    }, { new: true, runValidators: true });
    return { gig };
});
exports.gigUpdateService = gigUpdateService;
const getGigNamesByProviderIdService = (providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const gigs = yield gig_model_1.Gig.find({
        provider: providerId,
        status: "published",
    })
        .select("_id title")
        .lean();
    return gigs;
});
exports.getGigNamesByProviderIdService = getGigNamesByProviderIdService;
