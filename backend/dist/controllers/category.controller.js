"use strict";
// Categories
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteSubCategory = exports.deleteCategory = exports.getAllSubCategories = exports.getAllCategories = exports.createSubCategory = exports.createCategory = void 0;
const category_service_1 = require("../services/category.service");
const user_services_1 = require("../services/user.services");
const ApiError_1 = require("../utils/ApiError");
const ApiRespose_1 = require("../utils/ApiRespose");
const asynHandler_1 = require("../utils/asynHandler");
const createCategory = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = req.user._id.toString();
    if (!userId) {
        throw new ApiError_1.ApiError(401, "Only admin allowed to create category");
    }
    console.error("Here is Body: ", req.body);
    const { category } = yield (0, category_service_1.createCategoryService)(req.body, userId, req.file);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { category }, "Category created successfully"));
}));
exports.createCategory = createCategory;
const createSubCategory = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log("Here is sub category data: ", req.body);
    const { subCategory } = yield (0, category_service_1.createSubCategoryService)(req.body);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, { subCategory }, "Sub category created successfully"));
}));
exports.createSubCategory = createSubCategory;
const getAllCategories = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { allCategories } = yield (0, user_services_1.getAllCategoriesService)();
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, allCategories, "Categories fetched successfully"));
}));
exports.getAllCategories = getAllCategories;
const getAllSubCategories = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    console.log("All sub categories ");
    const { subcategories } = yield (0, category_service_1.getAllSubCategoriesService)();
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, subcategories, "SubCategories fetched successfully"));
}));
exports.getAllSubCategories = getAllSubCategories;
const deleteCategory = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const categoryId = req.params.categoryId;
    if (!categoryId) {
        throw new ApiError_1.ApiError(400, "Category Id is required");
    }
    yield (0, category_service_1.deleteCategoryService)(categoryId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "Category deleted successfully."));
}));
exports.deleteCategory = deleteCategory;
const deleteSubCategory = (0, asynHandler_1.asyncHandler)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const subCategoryId = req.params.subCategoryId;
    if (!subCategoryId) {
        throw new ApiError_1.ApiError(400, "Sub Category Id is required");
    }
    yield (0, category_service_1.deleteSubCategoryService)(subCategoryId);
    return res.status(200).json(new ApiRespose_1.ApiResponse(200, {}, "Sub Category deleted successfully"));
}));
exports.deleteSubCategory = deleteSubCategory;
