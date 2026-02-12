import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { useAppForm, withForm } from "@/lib/forms/app-form";
import {
	createSchemaValidators,
	toOptionalTrimmedString,
} from "@/lib/forms/form-options";
import { api } from "../../convex/_generated/api";

export const Route = createFileRoute("/portfolio")({
	beforeLoad: ({ context }) => {
		if (!context.isAuthenticated) {
			throw redirect({ to: "/signin" });
		}
	},
	component: PortfolioPage,
});

type BucketFormState = {
	name: string;
	notes: string;
};

const DEFAULT_BUCKET_FORM: BucketFormState = {
	name: "",
	notes: "",
};

const bucketFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, "نام سبد الزامی است.")
		.max(120, "نام سبد باید حداکثر ۱۲۰ کاراکتر باشد."),
	notes: z.string().max(1000, "یادداشت باید حداکثر ۱۰۰۰ کاراکتر باشد."),
});

const BucketFields = withForm({
	defaultValues: DEFAULT_BUCKET_FORM,
	props: {
		nameLabel: "نام سبد",
		notesLabel: "یادداشت",
		notesPlaceholder: "",
	},
	render: function Render({ form, nameLabel, notesLabel, notesPlaceholder }) {
		return (
			<FieldGroup>
				<form.AppField name="name">
					{(field) => (
						<field.TextInputField label={nameLabel} autoComplete="off" />
					)}
				</form.AppField>
				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label={notesLabel}
							placeholder={notesPlaceholder}
						/>
					)}
				</form.AppField>
			</FieldGroup>
		);
	},
});

function PortfolioPage() {
	const navigate = useNavigate();
	const { data: session } = authClient.useSession();
	const [isSigningOut, setIsSigningOut] = useState(false);
	const [createError, setCreateError] = useState<string | null>(null);
	const [editError, setEditError] = useState<string | null>(null);

	const activeBucketsQuery = useQuery(
		convexQuery(api.portfolio.listActiveBuckets, {}),
	);
	const allBucketsQuery = useQuery(
		convexQuery(api.portfolio.listBuckets, { includeArchived: true }),
	);

	const createBucketFn = useConvexMutation(api.portfolio.createBucket);
	const updateBucketFn = useConvexMutation(api.portfolio.updateBucket);
	const archiveBucketFn = useConvexMutation(api.portfolio.removeBucket);
	const restoreBucketFn = useConvexMutation(api.portfolio.restoreBucket);

	const createBucketMutation = useMutation({ mutationFn: createBucketFn });
	const updateBucketMutation = useMutation({ mutationFn: updateBucketFn });
	const archiveBucketMutation = useMutation({ mutationFn: archiveBucketFn });
	const restoreBucketMutation = useMutation({ mutationFn: restoreBucketFn });

	const [editingBucketId, setEditingBucketId] = useState<
		(string & { __tableName: "buckets" }) | null
	>(null);

	const createForm = useAppForm({
		defaultValues: DEFAULT_BUCKET_FORM,
		validators: createSchemaValidators(bucketFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setCreateError(null);
			try {
				await createBucketMutation.mutateAsync({
					name: value.name,
					notes: toOptionalTrimmedString(value.notes),
				});
				createForm.reset();
			} catch (error) {
				if (error instanceof Error) {
					setCreateError(error.message);
					return;
				}

				setCreateError("خطا در ایجاد سبد. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	const editForm = useAppForm({
		defaultValues: DEFAULT_BUCKET_FORM,
		validators: createSchemaValidators(bucketFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			if (!editingBucketId) {
				setEditError("سبد برای ویرایش انتخاب نشده است.");
				return;
			}

			setEditError(null);
			try {
				await updateBucketMutation.mutateAsync({
					bucketId: editingBucketId,
					name: value.name,
					notes: toOptionalTrimmedString(value.notes),
				});

				setEditingBucketId(null);
				editForm.reset();
			} catch (error) {
				if (error instanceof Error) {
					setEditError(error.message);
					return;
				}

				setEditError("خطا در ذخیره تغییرات. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	const activeBuckets = activeBucketsQuery.data ?? [];
	const archivedBuckets = (allBucketsQuery.data ?? []).filter(
		(bucket) => bucket.isArchived,
	);

	const isLoading = activeBucketsQuery.isPending || allBucketsQuery.isPending;
	const hasError = activeBucketsQuery.error || allBucketsQuery.error;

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

	return (
		<main className="mx-auto max-w-5xl space-y-6 p-6">
			<header className="flex flex-wrap items-start justify-between gap-3">
				<div className="space-y-1">
					<h1 className="text-2xl font-semibold">مدیریت سبدها</h1>
					<p className="text-sm text-muted-foreground">
						ایجاد، ویرایش و بایگانی سبدهای سرمایه‌گذاری
					</p>
					{session?.user?.email ? (
						<p className="text-xs text-muted-foreground">
							{session.user.email}
						</p>
					) : null}
				</div>
				<Button
					variant="outline"
					disabled={isSigningOut}
					onClick={async () => {
						setIsSigningOut(true);
						await authClient.signOut();
						await navigate({ to: "/signin" });
						setIsSigningOut(false);
					}}
				>
					{isSigningOut ? "در حال خروج..." : "خروج"}
				</Button>
			</header>

			<Card>
				<CardHeader>
					<CardTitle>ایجاد سبد جدید</CardTitle>
					<CardDescription>
						برای سازمان‌دهی دارایی‌ها یک سبد جدید اضافه کنید.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						className="space-y-4"
						onSubmit={(event) => {
							event.preventDefault();
							event.stopPropagation();
							void createForm.handleSubmit();
						}}
					>
						<BucketFields
							form={createForm}
							nameLabel="نام سبد"
							notesLabel="یادداشت"
							notesPlaceholder="توضیح کوتاه درباره این سبد"
						/>
						{createError ? (
							<FieldError errors={[{ message: createError }]} />
						) : null}
						<createForm.AppForm>
							<createForm.SubmitButton pendingContent="در حال ایجاد...">
								ایجاد سبد
							</createForm.SubmitButton>
						</createForm.AppForm>
					</form>
				</CardContent>
			</Card>

			<Card>
				<CardHeader>
					<CardTitle>سبدهای فعال</CardTitle>
					<CardDescription>فهرست سبدهای قابل استفاده</CardDescription>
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
							<div key={bucket._id} className="rounded-lg border p-4 space-y-3">
								<div className="flex flex-wrap items-center justify-between gap-2">
									<div className="space-y-1">
										<p className="font-medium">{bucket.name}</p>
									</div>
									<div className="flex flex-wrap gap-2">
										<Button
											variant="outline"
											onClick={() => {
												setEditingBucketId(bucket._id);
												setEditError(null);
												editForm.setFieldValue("name", bucket.name);
												editForm.setFieldValue("notes", bucket.notes ?? "");
											}}
										>
											ویرایش
										</Button>
										<Button
											variant="destructive"
											disabled={archiveBucketMutation.isPending}
											onClick={async () => {
												await archiveBucketMutation.mutateAsync({
													bucketId: bucket._id,
												});
												if (editingBucketId === bucket._id) {
													setEditingBucketId(null);
													setEditError(null);
													editForm.reset();
												}
											}}
										>
											بایگانی
										</Button>
									</div>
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

			{editingBucketId ? (
				<Card>
					<CardHeader>
						<CardTitle>ویرایش سبد</CardTitle>
						<CardDescription>
							جزئیات سبد انتخاب‌شده را به‌روزرسانی کنید.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<form
							className="space-y-4"
							onSubmit={(event) => {
								event.preventDefault();
								event.stopPropagation();
								void editForm.handleSubmit();
							}}
						>
							<BucketFields
								form={editForm}
								nameLabel="نام سبد"
								notesLabel="یادداشت"
								notesPlaceholder="توضیح کوتاه درباره این سبد"
							/>
							{editError ? (
								<FieldError errors={[{ message: editError }]} />
							) : null}
							<editForm.AppForm>
								<div className="flex flex-wrap gap-2">
									<editForm.SubmitButton pendingContent="در حال ذخیره...">
										ذخیره تغییرات
									</editForm.SubmitButton>
									<Button
										variant="outline"
										type="button"
										onClick={() => {
											setEditingBucketId(null);
											setEditError(null);
											editForm.reset();
										}}
									>
										انصراف
									</Button>
								</div>
							</editForm.AppForm>
						</form>
					</CardContent>
				</Card>
			) : null}

			<Card>
				<CardHeader>
					<CardTitle>سبدهای بایگانی‌شده</CardTitle>
					<CardDescription>
						این سبدها در جریان‌های جدید استفاده نمی‌شوند.
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					{archivedBuckets.length === 0 ? (
						<p className="text-sm text-muted-foreground">
							سبد بایگانی‌شده‌ای وجود ندارد.
						</p>
					) : (
						archivedBuckets.map((bucket) => (
							<div
								key={bucket._id}
								className="rounded-lg border p-4 flex flex-wrap items-center justify-between gap-3"
							>
								<div className="space-y-1">
									<p className="font-medium">{bucket.name}</p>
									{bucket.notes ? (
										<p className="text-sm text-muted-foreground">
											{bucket.notes}
										</p>
									) : null}
								</div>
								<Button
									variant="outline"
									disabled={restoreBucketMutation.isPending}
									onClick={async () => {
										await restoreBucketMutation.mutateAsync({
											bucketId: bucket._id,
										});
									}}
								>
									بازگردانی
								</Button>
							</div>
						))
					)}
				</CardContent>
			</Card>
		</main>
	);
}
