import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";

import { v } from "convex/values";

export const assetCategory = v.union(
	v.literal("crypto"),
	v.literal("metal"),
	v.literal("cash"),
	v.literal("bond"),
	v.literal("stock"),
	v.literal("other"),
);

export const transactionType = v.union(v.literal("buy"), v.literal("sell"));

export const bucketType = v.union(
	v.literal("exchange"),
	v.literal("bank"),
	v.literal("wallet"),
	v.literal("vault"),
);

export const bucketFields = {
	name: v.string(),
	notes: v.optional(v.string()),
	currency: v.optional(v.string()),
	bucketType: v.optional(bucketType),
	isArchived: v.boolean(),
};

export const assetFields = {
	name: v.string(),
	symbol: v.optional(v.string()),
	category: assetCategory,
	currency: v.optional(v.string()),
	unit: v.optional(v.string()),
};

export const transactionFields = {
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
	assetId: v.id("assets"),
	price: v.number(),
	recordedAt: v.number(),
	source: v.optional(v.string()),
};

export default defineSchema({
	...authTables,
	buckets: defineTable(bucketFields).index("by_isArchived", ["isArchived"]),
	assets: defineTable(assetFields).index("by_category", ["category"]),
	transactions: defineTable(transactionFields)
		.index("by_bucket", ["bucketId"])
		.index("by_asset", ["assetId"])
		.index("by_bucket_and_asset", ["bucketId", "assetId"])
		.index("by_asset_and_occurredAt", ["assetId", "occurredAt"])
		.index("by_bucket_and_occurredAt", ["bucketId", "occurredAt"]),
	priceHistory: defineTable(priceHistoryFields).index(
		"by_asset_and_recordedAt",
		["assetId", "recordedAt"],
	),
});
