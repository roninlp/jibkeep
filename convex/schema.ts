import { defineSchema, defineTable } from "convex/server";

import { v } from "convex/values";

export const assetCategory = v.union(
	v.literal("crypto"),
	v.literal("forex"),
	v.literal("metal"),
	v.literal("commodity"),
	v.literal("fund"),
	v.literal("cash"),
	v.literal("bond"),
	v.literal("stock"),
	v.literal("realEstate"),
	v.literal("collectible"),
	v.literal("other"),
);

export const transactionType = v.union(v.literal("buy"), v.literal("sell"));

export const bucketFields = {
	userId: v.optional(v.string()),
	name: v.string(),
	notes: v.optional(v.string()),
	isArchived: v.boolean(),
};

export const assetFields = {
	userId: v.optional(v.string()),
	name: v.string(),
	category: assetCategory,
	unit: v.optional(v.string()),
};

export const transactionFields = {
	userId: v.optional(v.string()),
	bucketId: v.id("buckets"),
	assetId: v.id("assets"),
	type: transactionType,
	quantity: v.number(),
	price: v.number(),
	fees: v.optional(v.number()),
	occurredAt: v.number(),
	notes: v.optional(v.string()),
};

export const priceHistoryFields = {
	userId: v.optional(v.string()),
	assetId: v.id("assets"),
	price: v.number(),
	recordedAt: v.number(),
	source: v.optional(v.string()),
};

export default defineSchema({
	buckets: defineTable(bucketFields)
		.index("by_userId", ["userId"])
		.index("by_userId_and_isArchived", ["userId", "isArchived"]),
	assets: defineTable(assetFields)
		.index("by_userId", ["userId"])
		.index("by_userId_and_category", ["userId", "category"]),
	transactions: defineTable(transactionFields)
		.index("by_userId_and_bucketId", ["userId", "bucketId"])
		.index("by_userId_and_assetId", ["userId", "assetId"])
		.index("by_userId_and_bucketId_and_assetId", [
			"userId",
			"bucketId",
			"assetId",
		])
		.index("by_userId_and_assetId_and_occurredAt", [
			"userId",
			"assetId",
			"occurredAt",
		])
		.index("by_userId_and_bucketId_and_occurredAt", [
			"userId",
			"bucketId",
			"occurredAt",
		]),
	priceHistory: defineTable(priceHistoryFields).index(
		"by_userId_and_assetId_and_recordedAt",
		["userId", "assetId", "recordedAt"],
	),
});
