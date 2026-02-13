import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { FormEvent } from "react";
import { useState } from "react";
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
import { useAppForm } from "@/lib/forms/app-form";
import {
	createSchemaValidators,
	toOptionalTrimmedString,
} from "@/lib/forms/form-options";
import { api } from "../../../convex/_generated/api";
import { AssetFields } from "./components/asset-fields";
import { BucketFields } from "./components/bucket-fields";
import { PortfolioHeader } from "./components/portfolio-header";
import {
	ASSET_CATEGORY_OPTIONS,
	DEFAULT_ASSET_FORM,
	DEFAULT_BUCKET_FORM,
} from "./constants";
import { assetFormSchema, bucketFormSchema } from "./schemas";
import type { AssetId, BucketId } from "./types";
import { getAssetCategoryLabel } from "./utils";

export function PortfolioPage() {
	const [createBucketOpen, setCreateBucketOpen] = useState(false);
	const [editBucketId, setEditBucketId] = useState<BucketId | null>(null);
	const [createAssetOpen, setCreateAssetOpen] = useState(false);
	const [editAssetId, setEditAssetId] = useState<AssetId | null>(null);
	const [createBucketError, setCreateBucketError] = useState<string | null>(
		null,
	);
	const [editBucketError, setEditBucketError] = useState<string | null>(null);
	const [createAssetError, setCreateAssetError] = useState<string | null>(null);
	const [editAssetError, setEditAssetError] = useState<string | null>(null);

	const activeBucketsQuery = useQuery(
		convexQuery(api.portfolio.listActiveBuckets, {}),
	);
	const assetsQuery = useQuery(convexQuery(api.portfolio.listAssets, {}));

	const createBucketMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.createBucket),
	});
	const updateBucketMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.updateBucket),
	});
	const createAssetMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.createAsset),
	});
	const updateAssetMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.updateAsset),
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

	const activeBuckets = activeBucketsQuery.data ?? [];
	const assets = assetsQuery.data ?? [];

	const isLoading = activeBucketsQuery.isPending || assetsQuery.isPending;
	const hasError = activeBucketsQuery.error || assetsQuery.error;

	if (isLoading) {
		return (
			<main className="mx-auto max-w-5xl p-6">
				<p className="text-sm text-muted-foreground">
					در حال بارگذاری سبدها...
				</p>
			</main>
		);
	}

	if (hasError) {
		return (
			<main className="mx-auto max-w-5xl p-6">
				<p className="text-sm text-destructive">
					خطا در دریافت اطلاعات سبدها. لطفاً دوباره تلاش کنید.
				</p>
			</main>
		);
	}

	const selectedBucketForEdit = activeBuckets.find(
		(bucket) => bucket._id === editBucketId,
	);
	const selectedAssetForEdit = assets.find(
		(asset) => asset._id === editAssetId,
	);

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

				<section className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
					لیست سبدها و دارایی‌ها از ستون کناری قابل مدیریت است.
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
