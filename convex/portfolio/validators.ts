import { v } from "convex/values";
import { assetCategory, transactionType } from "../schema";

export const bucketValidator = v.object({
	_id: v.id("buckets"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
	name: v.string(),
	notes: v.optional(v.string()),
	isArchived: v.boolean(),
});

export const assetValidator = v.object({
	_id: v.id("assets"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
	name: v.string(),
	category: assetCategory,
	unit: v.optional(v.string()),
});

export const transactionValidator = v.object({
	_id: v.id("transactions"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
	bucketId: v.id("buckets"),
	assetId: v.id("assets"),
	type: transactionType,
	quantity: v.number(),
	price: v.number(),
	fees: v.optional(v.number()),
	occurredAt: v.number(),
	notes: v.optional(v.string()),
});

export const priceHistoryValidator = v.object({
	_id: v.id("priceHistory"),
	_creationTime: v.number(),
	userId: v.optional(v.string()),
	assetId: v.id("assets"),
	price: v.number(),
	recordedAt: v.number(),
	source: v.optional(v.string()),
});

export const assetPerformanceValidator = v.object({
	assetId: v.id("assets"),
	assetName: v.string(),
	assetCategory: assetCategory,
	assetUnit: v.optional(v.string()),
	holdingQuantity: v.number(),
	avgCostPrice: v.number(),
	costBasis: v.number(),
	latestPrice: v.union(v.number(), v.null()),
	latestPriceRecordedAt: v.union(v.number(), v.null()),
	currentValue: v.union(v.number(), v.null()),
	unrealizedPnl: v.union(v.number(), v.null()),
	unrealizedPnlPercent: v.union(v.number(), v.null()),
});

export { assetCategory, transactionType };
