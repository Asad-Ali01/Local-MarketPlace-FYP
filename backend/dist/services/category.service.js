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
exports.getAllSubCategoriesService = exports.getAllCategoriesService = exports.deleteSubCategoryService = exports.deleteCategoryService = exports.createSubCategoryService = exports.createCategoryService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const category_model_1 = require("../models/category.model");
const subCategory_model_1 = require("../models/subCategory.model");
const ApiError_1 = require("../utils/ApiError");
const cloudinary_1 = require("../utils/cloudinary");
const createCategoryService = (data, userId, file) => __awaiter(void 0, void 0, void 0, function* () {
    const { name } = data;
    if (!name) {
        throw new ApiError_1.ApiError(400, "Category name is required");
    }
    let iconFileUploadToCloudinary;
    if (!file) {
        throw new ApiError_1.ApiError(400, "Icon file is missing");
    }
    else {
        iconFileUploadToCloudinary = yield (0, cloudinary_1.uploadToCloudinary)(file, userId, "category/icons");
    }
    const slug = name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
    const category = yield category_model_1.Category.create({
        name,
        slug,
        icon: iconFileUploadToCloudinary
    });
    return { category };
});
exports.createCategoryService = createCategoryService;
const createSubCategoryService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, category } = data;
    if (!name || !category) {
        throw new ApiError_1.ApiError(400, "Category and subcategory both are required");
    }
    // Check category exists
    const categoryExists = yield category_model_1.Category.findById(category);
    if (!categoryExists) {
        throw new ApiError_1.ApiError(404, "Category not found");
    }
    const slug = name.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
    const subCategory = yield subCategory_model_1.SubCategory.create({
        name,
        slug,
        category: category
    });
    return { subCategory };
});
exports.createSubCategoryService = createSubCategoryService;
const deleteCategoryService = (categoryId) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const deletedCategory = yield category_model_1.Category.findByIdAndDelete(categoryId, { session });
        if (!deletedCategory) {
            throw new ApiError_1.ApiError(404, "Category not found");
        }
        yield subCategory_model_1.SubCategory.deleteMany({ category: categoryId }, { session });
        yield session.commitTransaction();
    }
    catch (error) {
        yield session.abortTransaction();
        throw error;
    }
    finally {
        yield session.endSession();
    }
    return;
});
exports.deleteCategoryService = deleteCategoryService;
const deleteSubCategoryService = (subCategoryId) => __awaiter(void 0, void 0, void 0, function* () {
    const subCategory = yield subCategory_model_1.SubCategory.findByIdAndDelete(subCategoryId);
    if (!subCategory) {
        throw new ApiError_1.ApiError(404, "Sub Category not found");
    }
    return;
});
exports.deleteSubCategoryService = deleteSubCategoryService;
const getAllCategoriesService = () => __awaiter(void 0, void 0, void 0, function* () {
    const categories = yield category_model_1.Category.find().lean();
    return { categories };
});
exports.getAllCategoriesService = getAllCategoriesService;
const getAllSubCategoriesService = () => __awaiter(void 0, void 0, void 0, function* () {
    const subcategories = yield subCategory_model_1.SubCategory.find().populate("category", "name").lean();
    return { subcategories };
});
exports.getAllSubCategoriesService = getAllSubCategoriesService;
