import { ConvexError, v } from "convex/values";
import { authMutation, authQuery } from "../auth";
import { stripUndefined } from "./utils";
import { assetCategory, assetValidator } from "./validators";

export const listAssets = authQuery({
	args: {
		category: v.optional(assetCategory),
	},
	returns: v.array(assetValidator),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const category = args.category;
		if (category) {
			return await ctx.db
				.query("assets")
				.withIndex("by_userId_and_category", (q) =>
					q.eq("userId", userId).eq("category", category),
				)
				.order("asc")
				.collect();
		}
		return await ctx.db
			.query("assets")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.order("asc")
			.collect();
	},
});

export const createAsset = authMutation({
	args: {
		name: v.string(),
		category: assetCategory,
		unit: v.optional(v.string()),
	},
	returns: v.id("assets"),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		if (!args.name.trim()) throw new ConvexError("name cannot be empty");
		return await ctx.db.insert("assets", {
			userId,
			...args,
			name: args.name.trim(),
			unit: args.unit?.trim(),
		});
	},
});

export const updateAsset = authMutation({
	args: {
		assetId: v.id("assets"),
		name: v.optional(v.string()),
		category: v.optional(assetCategory),
		unit: v.optional(v.string()),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const { assetId, ...updates } = args;

		const existing = await ctx.db.get(assetId);
		if (!existing || existing.userId !== userId)
			throw new ConvexError("Asset not found");

		const cleanUpdates = stripUndefined({
			...updates,
			name: updates.name?.trim(),
			unit: updates.unit?.trim(),
		});

		if ("name" in cleanUpdates && !cleanUpdates.name) {
			throw new ConvexError("name cannot be empty");
		}

		if (Object.keys(cleanUpdates).length > 0) {
			await ctx.db.patch(assetId, cleanUpdates);
		}
		return null;
	},
});

export const removeAsset = authMutation({
	args: { assetId: v.id("assets") },
	returns: v.null(),
	handler: async (ctx, args) => {
		const { userId } = ctx;
		const existing = await ctx.db.get(args.assetId);
		if (!existing || existing.userId !== userId)
			throw new ConvexError("Asset not found");

		const relatedTx = await ctx.db
			.query("transactions")
			.withIndex("by_userId_and_assetId", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
			)
			.first();

		if (relatedTx) {
			throw new ConvexError(
				"Cannot delete asset with existing transactions. Remove transactions first.",
			);
		}

		const latestPrice = await ctx.db
			.query("priceHistory")
			.withIndex("by_userId_and_assetId_and_recordedAt", (q) =>
				q.eq("userId", userId).eq("assetId", args.assetId),
			)
			.first();

		if (latestPrice) {
			throw new ConvexError(
				"Cannot delete asset with existing price history. Remove prices first.",
			);
		}

		await ctx.db.delete(args.assetId);
		return null;
	},
});
