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
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGigsWithCursorService = exports.searchServicesService = void 0;
const gig_model_1 = require("../models/gig.model");
const subCategory_model_1 = require("../models/subCategory.model");
const escapeRegex_1 = require("../utils/escapeRegex");
const searchServicesService = (q) => __awaiter(void 0, void 0, void 0, function* () {
    const query = q.trim();
    if (!query) {
        return [];
    }
    //  This will make regex query as literal like C++ to C\+\+ becuase in regex + means 1 or more tahn 1
    const escapedQuery = (0, escapeRegex_1.escapeRegex)(query);
    //  This will that escapedQuery adn make regex here "i" means not sensitive like C++ and c++ both are smae 
    const regex = new RegExp(`^${escapedQuery}`, "i");
    const [subCategories, gigs] = yield Promise.all([
        subCategory_model_1.SubCategory.find({
            name: regex,
        })
            .limit(5)
            .lean(),
        gig_model_1.Gig.find({
            status: "published",
            title: regex
        })
            .limit(5)
            .lean()
    ]);
    const suggestions = [
        ...subCategories.map((subCategory) => ({
            type: "subCategory",
            text: subCategory.name,
            slug: subCategory.slug
        })),
        ...gigs.map((gig) => ({
            type: "gig",
            text: gig.title,
            gigId: gig._id
        }))
    ];
    //Removing duplicates
    const uniqueSuggestions = Array.from(new Map(suggestions.map((item) => [
        item.text.trim().toLowerCase(),
        item
    ])).values());
    return uniqueSuggestions.slice(0, 8);
});
exports.searchServicesService = searchServicesService;
// Get gigs from search with cursor pagination
const getGigsWithCursorService = (_a) => __awaiter(void 0, [_a], void 0, function* ({ limit = 20, cursor, query }) {
    const safeLimit = Math.min(Math.max(limit, 1), 50);
    const filter = {
        status: "published"
    };
    // If cursor exists, get documents AFTER the last
    // document from the previous request.
    //   If createdAt is same then use _id as refrence to fetch next documents.
    if (query === null || query === void 0 ? void 0 : query.trim()) {
        filter.title = {
            $regex: query.trim(),
            $options: "i"
        };
    }
    if (cursor) {
        filter.$or = [
            {
                createdAt: {
                    $lt: new Date(cursor.createdAt)
                }
            },
            {
                createdAt: new Date(cursor.createdAt),
                _id: {
                    $lt: cursor._id
                }
            }
        ];
    }
    const gigs = yield gig_model_1.Gig.find(filter)
        .populate("provider", "name")
        .populate("category", "name slug")
        .populate("subCategory", "name slug")
        .sort({
        createdAt: -1,
        _id: -1,
    })
        .limit(safeLimit + 1)
        .lean();
    // We fetched one extra document only to know
    // whether another page exists.
    const hasMore = gigs.length > safeLimit;
    const results = hasMore ? gigs.slice(0, safeLimit) : gigs;
    let nextCursor = null;
    if (hasMore) {
        // Select the last Gig
        const lastGig = results[results.length - 1];
        nextCursor = {
            createdAt: lastGig.createdAt.toISOString(),
            _id: lastGig._id.toString()
        };
    }
    return {
        gigs: results,
        nextCursor,
        hasMore
    };
});
exports.getGigsWithCursorService = getGigsWithCursorService;
