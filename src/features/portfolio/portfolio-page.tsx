import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverHeader,
	PopoverTitle,
	PopoverTrigger,
} from "@/components/ui/popover";
import { useAppForm } from "@/lib/forms/app-form";
import {
	createSchemaValidators,
	toOptionalTrimmedString,
} from "@/lib/forms/form-options";
import { api } from "../../../convex/_generated/api";
import { AssetFields } from "./components/asset-fields";
import { BucketFields } from "./components/bucket-fields";
import { PortfolioHeader } from "./components/portfolio-header";
import { TransactionFields } from "./components/transaction-fields";
import {
	ASSET_CATEGORY_OPTIONS,
	DEFAULT_ASSET_FORM,
	DEFAULT_BUCKET_FORM,
	DEFAULT_TRANSACTION_FORM,
	TRANSACTION_TYPE_OPTIONS,
} from "./constants";
import {
	assetFormSchema,
	bucketFormSchema,
	transactionFormSchema,
} from "./schemas";
import type { AssetId, BucketId } from "./types";
import {
	formatCurrency,
	formatNumber,
	formatPercent,
	formatTimestamp,
	getAssetCategoryLabel,
	parseOptionalNumber,
} from "./utils";

export function PortfolioPage() {
	const [createBucketOpen, setCreateBucketOpen] = useState(false);
	const [editBucketId, setEditBucketId] = useState<BucketId | null>(null);
	const [createAssetOpen, setCreateAssetOpen] = useState(false);
	const [createTransactionOpen, setCreateTransactionOpen] = useState(false);
	const [editAssetId, setEditAssetId] = useState<AssetId | null>(null);
	const [createBucketError, setCreateBucketError] = useState<string | null>(
		null,
	);
	const [editBucketError, setEditBucketError] = useState<string | null>(null);
	const [createAssetError, setCreateAssetError] = useState<string | null>(null);
	const [editAssetError, setEditAssetError] = useState<string | null>(null);
	const [createTransactionError, setCreateTransactionError] = useState<
		string | null
	>(null);
	const [pricePopoverAssetId, setPricePopoverAssetId] =
		useState<AssetId | null>(null);
	const [priceDraftByAssetId, setPriceDraftByAssetId] = useState<
		Record<string, string>
	>({});
	const [priceErrorByAssetId, setPriceErrorByAssetId] = useState<
		Record<string, string | null>
	>({});

	const activeBucketsQuery = useQuery(
		convexQuery(api.portfolio.listActiveBuckets, {}),
	);
	const assetsQuery = useQuery(convexQuery(api.portfolio.listAssets, {}));
	const assetPerformanceQuery = useQuery(
		convexQuery(api.portfolio.listAssetPerformance, {}),
	);

	const createBucketMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.createBucket),
	});
	const updateBucketMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.updateBucket),
	});
	const createAssetMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.createAsset),
	});
	const addTransactionMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.addTransaction),
	});
	const updateAssetMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.updateAsset),
	});
	const recordPriceMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.recordPrice),
	});

	const createBucketForm = useAppForm({
		defaultValues: DEFAULT_BUCKET_FORM,
		validators: createSchemaValidators(bucketFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setCreateBucketError(null);
			try {
				await createBucketMutation.mutateAsync({
					name: value.name,
					notes: toOptionalTrimmedString(value.notes),
				});
				createBucketForm.reset();
				setCreateBucketOpen(false);
			} catch (error) {
				if (error instanceof Error) {
					setCreateBucketError(error.message);
					return;
				}
				setCreateBucketError("خطا در ایجاد سبد. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	const editBucketForm = useAppForm({
		defaultValues: DEFAULT_BUCKET_FORM,
		validators: createSchemaValidators(bucketFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			if (!editBucketId) {
				setEditBucketError("سبد برای ویرایش انتخاب نشده است.");
				return;
			}

			setEditBucketError(null);
			try {
				await updateBucketMutation.mutateAsync({
					bucketId: editBucketId,
					name: value.name,
					notes: toOptionalTrimmedString(value.notes),
				});
				setEditBucketId(null);
				editBucketForm.reset();
			} catch (error) {
				if (error instanceof Error) {
					setEditBucketError(error.message);
					return;
				}
				setEditBucketError("خطا در ذخیره تغییرات. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	const createAssetForm = useAppForm({
		defaultValues: DEFAULT_ASSET_FORM,
		validators: createSchemaValidators(assetFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setCreateAssetError(null);
			try {
				await createAssetMutation.mutateAsync({
					name: value.name,
					category: value.category,
					unit: toOptionalTrimmedString(value.unit),
				});
				createAssetForm.reset();
				setCreateAssetOpen(false);
			} catch (error) {
				if (error instanceof Error) {
					setCreateAssetError(error.message);
					return;
				}
				setCreateAssetError("خطا در ایجاد دارایی. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	const editAssetForm = useAppForm({
		defaultValues: DEFAULT_ASSET_FORM,
		validators: createSchemaValidators(assetFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			if (!editAssetId) {
				setEditAssetError("دارایی برای ویرایش انتخاب نشده است.");
				return;
			}

			setEditAssetError(null);
			try {
				await updateAssetMutation.mutateAsync({
					assetId: editAssetId,
					name: value.name,
					category: value.category,
					unit: toOptionalTrimmedString(value.unit),
				});
				setEditAssetId(null);
				editAssetForm.reset();
			} catch (error) {
				if (error instanceof Error) {
					setEditAssetError(error.message);
					return;
				}
				setEditAssetError(
					"خطا در ذخیره تغییرات دارایی. لطفاً دوباره تلاش کنید.",
				);
			}
		},
	});

	const createTransactionForm = useAppForm({
		defaultValues: DEFAULT_TRANSACTION_FORM,
		validators: createSchemaValidators(transactionFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setCreateTransactionError(null);
			try {
				await addTransactionMutation.mutateAsync({
					bucketId: value.bucketId as BucketId,
					assetId: value.assetId as AssetId,
					type: "buy",
					quantity: Number(value.quantity),
					price: Number(value.price),
					fees: parseOptionalNumber(value.fees),
					occurredAt: value.occurredAt.getTime(),
					notes: toOptionalTrimmedString(value.notes),
				});

				const currentBucketId = value.bucketId;
				const currentAssetId = value.assetId;
				createTransactionForm.reset();
				createTransactionForm.setFieldValue("type", "buy");
				createTransactionForm.setFieldValue("bucketId", currentBucketId);
				createTransactionForm.setFieldValue("assetId", currentAssetId);
				createTransactionForm.setFieldValue("occurredAt", new Date());
				setCreateTransactionOpen(false);
			} catch (error) {
				if (error instanceof Error) {
					setCreateTransactionError(error.message);
					return;
				}
				setCreateTransactionError(
					"خطا در ثبت خرید دارایی. لطفاً دوباره تلاش کنید.",
				);
			}
		},
	});

	const activeBuckets = activeBucketsQuery.data ?? [];
	const assets = assetsQuery.data ?? [];
	const assetPerformance = assetPerformanceQuery.data ?? [];
	const bucketOptions = activeBuckets.map((bucket) => ({
		label: bucket.name,
		value: bucket._id,
	}));
	const assetOptions = assets.map((asset) => ({
		label: asset.name,
		value: asset._id,
	}));
	const hasRequiredTransactionData =
		activeBuckets.length > 0 && assets.length > 0;

	const openPricePopover = (assetId: AssetId, latestPrice: number | null) => {
		setPricePopoverAssetId(assetId);
		setPriceDraftByAssetId((previous) => ({
			...previous,
			[assetId]:
				previous[assetId] ?? (latestPrice === null ? "" : String(latestPrice)),
		}));
		setPriceErrorByAssetId((previous) => ({
			...previous,
			[assetId]: null,
		}));
	};

	const closePricePopover = (assetId: AssetId) => {
		setPricePopoverAssetId((previous) =>
			previous === assetId ? null : previous,
		);
		setPriceErrorByAssetId((previous) => ({
			...previous,
			[assetId]: null,
		}));
	};

	const handlePriceDraftChange = (assetId: AssetId, value: string) => {
		setPriceDraftByAssetId((previous) => ({
			...previous,
			[assetId]: value,
		}));
		setPriceErrorByAssetId((previous) => ({
			...previous,
			[assetId]: null,
		}));
	};

	const submitAssetPrice = async (assetId: AssetId) => {
		const rawValue = priceDraftByAssetId[assetId]?.trim() ?? "";
		if (!rawValue) {
			setPriceErrorByAssetId((previous) => ({
				...previous,
				[assetId]: "قیمت را وارد کنید.",
			}));
			return;
		}

		const parsedPrice = Number(rawValue);
		if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
			setPriceErrorByAssetId((previous) => ({
				...previous,
				[assetId]: "قیمت باید یک عدد معتبر و غیرمنفی باشد.",
			}));
			return;
		}

		try {
			await recordPriceMutation.mutateAsync({
				assetId,
				price: parsedPrice,
				recordedAt: Date.now(),
				source: "manual-popover",
			});
			setPricePopoverAssetId((previous) =>
				previous === assetId ? null : previous,
			);
		} catch (error) {
			setPriceErrorByAssetId((previous) => ({
				...previous,
				[assetId]:
					error instanceof Error
						? error.message
						: "خطا در ثبت قیمت. لطفاً دوباره تلاش کنید.",
			}));
		}
	};

	const isLoading =
		activeBucketsQuery.isPending ||
		assetsQuery.isPending ||
		assetPerformanceQuery.isPending;
	const hasError =
		activeBucketsQuery.error ||
		assetsQuery.error ||
		assetPerformanceQuery.error;

	const selectedBucketForEdit = activeBuckets.find(
		(bucket) => bucket._id === editBucketId,
	);
	const selectedAssetForEdit = assets.find(
		(asset) => asset._id === editAssetId,
	);

	if (isLoading) {
		return (
			<main className="mx-auto max-w-6xl p-6">
				<p className="text-sm text-muted-foreground">در حال بارگذاری...</p>
			</main>
		);
	}

	if (hasError) {
		return (
			<main className="mx-auto max-w-6xl p-6">
				<p className="text-sm text-destructive">
					خطا در دریافت داده‌ها. لطفاً صفحه را تازه‌سازی کنید.
				</p>
			</main>
		);
	}

	return (
		<main className="mx-auto max-w-6xl space-y-6 p-6">
			<PortfolioHeader />

			<div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
				<aside className="space-y-6">
					<Card>
						<CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
							<CardTitle>سبدها</CardTitle>
							<Button onClick={() => setCreateBucketOpen(true)}>
								ایجاد سبد
							</Button>
						</CardHeader>
						<CardContent className="space-y-3">
							{activeBuckets.length === 0 ? (
								<Empty>
									<EmptyHeader>
										<EmptyTitle>سبدی ثبت نشده است</EmptyTitle>
										<EmptyDescription>
											برای شروع، یک سبد جدید ایجاد کنید.
										</EmptyDescription>
									</EmptyHeader>
								</Empty>
							) : (
								activeBuckets.map((bucket) => (
									<div
										key={bucket._id}
										className="rounded-lg border p-3 space-y-2"
									>
										<div className="flex items-center justify-between gap-2">
											<p className="font-medium">{bucket.name}</p>
											<Button
												variant="outline"
												size="sm"
												onClick={() => {
													setEditBucketError(null);
													setEditBucketId(bucket._id);
													editBucketForm.setFieldValue("name", bucket.name);
													editBucketForm.setFieldValue(
														"notes",
														bucket.notes ?? "",
													);
												}}
											>
												ویرایش
											</Button>
										</div>
										{bucket.notes ? (
											<p className="text-sm text-muted-foreground">
												{bucket.notes}
											</p>
										) : null}
									</div>
								))
							)}
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
							<CardTitle>دارایی‌ها</CardTitle>
							<Button onClick={() => setCreateAssetOpen(true)}>
								ایجاد دارایی
							</Button>
						</CardHeader>
						<CardContent className="space-y-3">
							{assets.length === 0 ? (
								<Empty>
									<EmptyHeader>
										<EmptyTitle>دارایی‌ای ثبت نشده است</EmptyTitle>
										<EmptyDescription>
											ابتدا یک دارایی جدید اضافه کنید.
										</EmptyDescription>
									</EmptyHeader>
								</Empty>
							) : (
								assets.map((asset) => (
									<div
										key={asset._id}
										className="rounded-lg border p-3 space-y-2"
									>
										<div className="flex items-center justify-between gap-2">
											<p className="font-medium">{asset.name}</p>
											<Button
												variant="outline"
												size="sm"
												onClick={() => {
													setEditAssetError(null);
													setEditAssetId(asset._id);
													editAssetForm.setFieldValue("name", asset.name);
													editAssetForm.setFieldValue(
														"category",
														asset.category,
													);
													editAssetForm.setFieldValue("unit", asset.unit ?? "");
												}}
											>
												ویرایش
											</Button>
										</div>
										<p className="text-sm text-muted-foreground">
											{getAssetCategoryLabel(asset.category)}
											{asset.unit ? ` • ${asset.unit}` : ""}
										</p>
									</div>
								))
							)}
						</CardContent>
					</Card>
				</aside>

				<section className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle>وضعیت همه دارایی‌ها</CardTitle>
						</CardHeader>
						<CardContent className="space-y-3">
							{assetPerformance.length === 0 ? (
								<Empty>
									<EmptyHeader>
										<EmptyTitle>دارایی‌ای برای تحلیل وجود ندارد</EmptyTitle>
										<EmptyDescription>
											بعد از ایجاد دارایی و ثبت تراکنش، سود/زیان اینجا نمایش
											داده می‌شود.
										</EmptyDescription>
									</EmptyHeader>
								</Empty>
							) : (
								assetPerformance.map((item) => {
									const priceError = priceErrorByAssetId[item.assetId] ?? null;
									const priceDraft = priceDraftByAssetId[item.assetId] ?? "";
									const pnlClassName =
										item.unrealizedPnl === null
											? "text-muted-foreground"
											: item.unrealizedPnl > 0
												? "text-primary"
												: item.unrealizedPnl < 0
													? "text-destructive"
													: "text-foreground";

									return (
										<div
											key={item.assetId}
											className="rounded-lg border p-3 space-y-3"
										>
											<div className="flex flex-wrap items-center justify-between gap-2">
												<div className="space-y-1">
													<p className="font-medium">{item.assetName}</p>
													<p className="text-xs text-muted-foreground">
														{getAssetCategoryLabel(item.assetCategory)}
														{item.assetUnit ? ` • ${item.assetUnit}` : ""}
													</p>
												</div>
												<Badge
													variant={
														item.unrealizedPnl === null
															? "outline"
															: item.unrealizedPnl < 0
																? "destructive"
																: "secondary"
													}
												>
													{item.unrealizedPnl === null
														? "قیمت ثبت نشده"
														: item.unrealizedPnl >= 0
															? "در سود"
															: "در زیان"}
												</Badge>
											</div>

											<div className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2 lg:grid-cols-3">
												<p>موجودی: {formatNumber(item.holdingQuantity)}</p>
												<p>میانگین خرید: {formatCurrency(item.avgCostPrice)}</p>
												<p>بهای تمام‌شده: {formatCurrency(item.costBasis)}</p>
												<p>
													قیمت روز:{" "}
													{item.latestPrice === null
														? "—"
														: formatCurrency(item.latestPrice)}
												</p>
												<p>
													ارزش فعلی:{" "}
													{item.currentValue === null
														? "—"
														: formatCurrency(item.currentValue)}
												</p>
												<p className={pnlClassName}>
													سود/زیان:{" "}
													{item.unrealizedPnl === null
														? "—"
														: formatCurrency(item.unrealizedPnl)}
													{item.unrealizedPnlPercent === null
														? ""
														: ` (${formatPercent(item.unrealizedPnlPercent)})`}
												</p>
											</div>

											<div className="flex flex-wrap items-center justify-between gap-2 pt-1">
												<p className="text-xs text-muted-foreground">
													آخرین بروزرسانی قیمت:{" "}
													{item.latestPriceRecordedAt
														? formatTimestamp(item.latestPriceRecordedAt)
														: "ثبت نشده"}
												</p>
												<Popover
													open={pricePopoverAssetId === item.assetId}
													onOpenChange={(open) => {
														if (open) {
															openPricePopover(item.assetId, item.latestPrice);
															return;
														}
														closePricePopover(item.assetId);
													}}
												>
													<PopoverTrigger>
														<Button variant="outline" size="sm">
															ثبت/تغییر قیمت روز
														</Button>
													</PopoverTrigger>
													<PopoverContent className="w-80 space-y-3">
														<PopoverHeader>
															<PopoverTitle>
																قیمت روز {item.assetName}
															</PopoverTitle>
															<PopoverDescription>
																قیمت واحد را به تومان ثبت کنید.
															</PopoverDescription>
														</PopoverHeader>
														<Input
															type="number"
															min={0}
															step="any"
															placeholder="مثال: 1200000"
															value={priceDraft}
															onChange={(event) =>
																handlePriceDraftChange(
																	item.assetId,
																	event.currentTarget.value,
																)
															}
														/>
														{priceError ? (
															<p className="text-xs text-destructive">
																{priceError}
															</p>
														) : null}
														<div className="flex justify-end gap-2">
															<Button
																variant="outline"
																size="sm"
																onClick={() => closePricePopover(item.assetId)}
															>
																انصراف
															</Button>
															<Button
																size="sm"
																disabled={recordPriceMutation.isPending}
																onClick={() =>
																	void submitAssetPrice(item.assetId)
																}
															>
																{recordPriceMutation.isPending
																	? "در حال ثبت..."
																	: "ذخیره"}
															</Button>
														</div>
													</PopoverContent>
												</Popover>
											</div>
										</div>
									);
								})
							)}
						</CardContent>
					</Card>

					<Card>
						<CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
							<CardTitle>خرید دارایی</CardTitle>
							<Button
								onClick={() => setCreateTransactionOpen(true)}
								disabled={!hasRequiredTransactionData}
							>
								ثبت خرید
							</Button>
						</CardHeader>
						<CardContent className="text-sm text-muted-foreground">
							{hasRequiredTransactionData
								? "فرم خرید در پنجره جداگانه باز می‌شود تا صفحه اصلی خلوت بماند."
								: "برای ثبت خرید، ابتدا حداقل یک سبد فعال و یک دارایی ایجاد کنید."}
						</CardContent>
					</Card>
				</section>
			</div>

			<Dialog open={createBucketOpen} onOpenChange={setCreateBucketOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>ایجاد سبد</DialogTitle>
						<DialogDescription>
							برای سازمان‌دهی دارایی‌ها یک سبد جدید اضافه کنید.
						</DialogDescription>
					</DialogHeader>
					<form
						className="space-y-4"
						onSubmit={(event: FormEvent<HTMLFormElement>) => {
							event.preventDefault();
							event.stopPropagation();
							void createBucketForm.handleSubmit();
						}}
					>
						<BucketFields
							form={createBucketForm}
							nameLabel="نام سبد"
							notesLabel="یادداشت"
							notesPlaceholder="توضیح کوتاه درباره این سبد"
						/>
						{createBucketError ? (
							<FieldError errors={[{ message: createBucketError }]} />
						) : null}
						<createBucketForm.AppForm>
							<createBucketForm.SubmitButton pendingContent="در حال ایجاد...">
								ایجاد سبد
							</createBucketForm.SubmitButton>
						</createBucketForm.AppForm>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog
				open={createTransactionOpen}
				onOpenChange={(open) => {
					setCreateTransactionOpen(open);
					if (!open) {
						setCreateTransactionError(null);
						createTransactionForm.reset();
						createTransactionForm.setFieldValue("type", "buy");
						createTransactionForm.setFieldValue("occurredAt", new Date());
					}
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>ثبت خرید دارایی</DialogTitle>
						<DialogDescription>
							خرید دارایی را برای یک سبد ثبت کنید تا در گزارش‌ها و داشبوردهای
							بعدی قابل تحلیل باشد.
						</DialogDescription>
					</DialogHeader>
					{!hasRequiredTransactionData ? (
						<p className="text-sm text-muted-foreground">
							برای ثبت خرید، حداقل یک سبد فعال و یک دارایی لازم است.
						</p>
					) : (
						<form
							className="space-y-4"
							onSubmit={(event: FormEvent<HTMLFormElement>) => {
								event.preventDefault();
								event.stopPropagation();
								void createTransactionForm.handleSubmit();
							}}
						>
							<TransactionFields
								form={createTransactionForm}
								bucketOptions={bucketOptions}
								assetOptions={assetOptions}
								showTypeField={false}
								transactionTypeOptions={TRANSACTION_TYPE_OPTIONS}
							/>
							{createTransactionError ? (
								<FieldError errors={[{ message: createTransactionError }]} />
							) : null}
							<createTransactionForm.AppForm>
								<createTransactionForm.SubmitButton pendingContent="در حال ثبت...">
									ثبت خرید
								</createTransactionForm.SubmitButton>
							</createTransactionForm.AppForm>
						</form>
					)}
				</DialogContent>
			</Dialog>

			<Dialog
				open={editBucketId !== null}
				onOpenChange={(open) => {
					if (!open) {
						setEditBucketId(null);
						setEditBucketError(null);
						editBucketForm.reset();
					}
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>ویرایش سبد</DialogTitle>
						<DialogDescription>
							{selectedBucketForEdit
								? `در حال ویرایش: ${selectedBucketForEdit.name}`
								: "جزئیات سبد را به‌روزرسانی کنید."}
						</DialogDescription>
					</DialogHeader>
					<form
						className="space-y-4"
						onSubmit={(event: FormEvent<HTMLFormElement>) => {
							event.preventDefault();
							event.stopPropagation();
							void editBucketForm.handleSubmit();
						}}
					>
						<BucketFields
							form={editBucketForm}
							nameLabel="نام سبد"
							notesLabel="یادداشت"
							notesPlaceholder="توضیح کوتاه درباره این سبد"
						/>
						{editBucketError ? (
							<FieldError errors={[{ message: editBucketError }]} />
						) : null}
						<editBucketForm.AppForm>
							<editBucketForm.SubmitButton pendingContent="در حال ذخیره...">
								ذخیره تغییرات
							</editBucketForm.SubmitButton>
						</editBucketForm.AppForm>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog open={createAssetOpen} onOpenChange={setCreateAssetOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>ایجاد دارایی</DialogTitle>
						<DialogDescription>
							دارایی‌هایی که در سبدها استفاده می‌کنید را اضافه کنید.
						</DialogDescription>
					</DialogHeader>
					<form
						className="space-y-4"
						onSubmit={(event: FormEvent<HTMLFormElement>) => {
							event.preventDefault();
							event.stopPropagation();
							void createAssetForm.handleSubmit();
						}}
					>
						<AssetFields
							form={createAssetForm}
							categoryOptions={ASSET_CATEGORY_OPTIONS}
						/>
						{createAssetError ? (
							<FieldError errors={[{ message: createAssetError }]} />
						) : null}
						<createAssetForm.AppForm>
							<createAssetForm.SubmitButton pendingContent="در حال ایجاد...">
								ایجاد دارایی
							</createAssetForm.SubmitButton>
						</createAssetForm.AppForm>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog
				open={editAssetId !== null}
				onOpenChange={(open) => {
					if (!open) {
						setEditAssetId(null);
						setEditAssetError(null);
						editAssetForm.reset();
					}
				}}
			>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>ویرایش دارایی</DialogTitle>
						<DialogDescription>
							{selectedAssetForEdit
								? `در حال ویرایش: ${selectedAssetForEdit.name}`
								: "جزئیات دارایی را به‌روزرسانی کنید."}
						</DialogDescription>
					</DialogHeader>
					<form
						className="space-y-4"
						onSubmit={(event: FormEvent<HTMLFormElement>) => {
							event.preventDefault();
							event.stopPropagation();
							void editAssetForm.handleSubmit();
						}}
					>
						<AssetFields
							form={editAssetForm}
							categoryOptions={ASSET_CATEGORY_OPTIONS}
						/>
						{editAssetError ? (
							<FieldError errors={[{ message: editAssetError }]} />
						) : null}
						<editAssetForm.AppForm>
							<editAssetForm.SubmitButton pendingContent="در حال ذخیره...">
								ذخیره تغییرات
							</editAssetForm.SubmitButton>
						</editAssetForm.AppForm>
					</form>
				</DialogContent>
			</Dialog>
		</main>
	);
}
