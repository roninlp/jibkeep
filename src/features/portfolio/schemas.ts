import * as z from "zod";

export const bucketFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "نام سبد الزامی است.")
		.max(120, "نام سبد باید حداکثر ۱۲۰ کاراکتر باشد."),
	notes: z.string().max(1000, "یادداشت باید حداکثر ۱۰۰۰ کاراکتر باشد."),
});

export const assetFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "نام دارایی الزامی است.")
		.max(120, "نام دارایی باید حداکثر ۱۲۰ کاراکتر باشد."),
	category: z.enum([
		"crypto",
		"forex",
		"metal",
		"commodity",
		"fund",
		"cash",
		"bond",
		"stock",
		"realEstate",
		"collectible",
		"other",
	]),
	unit: z.string().max(30, "واحد باید حداکثر ۳۰ کاراکتر باشد."),
});

export const transactionFormSchema = z
	.object({
		bucketId: z.string().min(1, "انتخاب سبد الزامی است."),
		assetId: z.string().min(1, "انتخاب دارایی الزامی است."),
		type: z.enum(["buy", "sell"]),
		quantity: z.string().refine((value) => {
			const parsedValue = Number(value);
			return Number.isFinite(parsedValue) && parsedValue > 0;
		}, "تعداد باید بزرگ‌تر از صفر باشد."),
		price: z.string().refine((value) => {
			const parsedValue = Number(value);
			return Number.isFinite(parsedValue) && parsedValue >= 0;
		}, "قیمت باید صفر یا بزرگ‌تر باشد."),
		fees: z.string().refine((value) => {
			if (value.trim() === "") return true;
			const parsedValue = Number(value);
			return Number.isFinite(parsedValue) && parsedValue >= 0;
		}, "کارمزد باید صفر یا بزرگ‌تر باشد."),
		occurredAt: z.string().min(1, "زمان انجام تراکنش الزامی است."),
		notes: z.string().max(1000, "یادداشت باید حداکثر ۱۰۰۰ کاراکتر باشد."),
	})
	.refine((value) => Number.isFinite(new Date(value.occurredAt).getTime()), {
		path: ["occurredAt"],
		message: "زمان انجام تراکنش معتبر نیست.",
	});
