import type {
	AssetCategory,
	AssetFormState,
	BucketFormState,
	SelectOption,
	TransactionFormState,
	TransactionType,
} from "./types";

export const DEFAULT_BUCKET_FORM: BucketFormState = {
	name: "",
	notes: "",
};

export const DEFAULT_ASSET_FORM: AssetFormState = {
	name: "",
	category: "crypto",
	unit: "",
};

export const DEFAULT_TRANSACTION_FORM: TransactionFormState = {
	bucketId: "",
	assetId: "",
	type: "buy",
	quantity: "",
	price: "",
	fees: "",
	occurredAt: new Date().toISOString().slice(0, 16),
	notes: "",
};

export const ASSET_CATEGORY_OPTIONS: Array<SelectOption<AssetCategory>> = [
	{ label: "رمزارز", value: "crypto" },
	{ label: "ارز خارجی", value: "forex" },
	{ label: "فلز", value: "metal" },
	{ label: "کالا", value: "commodity" },
	{ label: "صندوق", value: "fund" },
	{ label: "وجه نقد", value: "cash" },
	{ label: "اوراق", value: "bond" },
	{ label: "سهام", value: "stock" },
	{ label: "املاک", value: "realEstate" },
	{ label: "کلکسیونی", value: "collectible" },
	{ label: "سایر", value: "other" },
];

export const TRANSACTION_TYPE_OPTIONS: Array<SelectOption<TransactionType>> = [
	{ label: "خرید", value: "buy" },
	{ label: "فروش", value: "sell" },
];
