import { convexQuery, useConvexMutation } from "@convex-dev/react-query";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { api } from "../../convex/_generated/api";

export const Route = createFileRoute("/portfolio")({
	component: PortfolioPage,
});

type BucketType = "exchange" | "bank" | "wallet" | "vault";

type BucketFormState = {
	name: string;
	currency: string;
	bucketType: BucketType | "none";
	notes: string;
};

const DEFAULT_FORM: BucketFormState = {
	name: "",
	currency: "",
	bucketType: "none",
	notes: "",
};

const bucketTypeLabels: Record<BucketType, string> = {
	exchange: "صرافی",
	bank: "بانک",
	wallet: "کیف پول",
	vault: "گاوصندوق",
};

function toOptionalString(value: string) {
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : undefined;
}

function toOptionalBucketType(value: BucketType | "none") {
	return value === "none" ? undefined : value;
}

function PortfolioPage() {
	const createNameId = useId();
	const createCurrencyId = useId();
	const createNotesId = useId();
	const editNameId = useId();
	const editCurrencyId = useId();
	const editNotesId = useId();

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

	const [createForm, setCreateForm] = useState<BucketFormState>(DEFAULT_FORM);
	const [editingBucketId, setEditingBucketId] = useState<
		(string & { __tableName: "buckets" }) | null
	>(null);
	const [editForm, setEditForm] = useState<BucketFormState>(DEFAULT_FORM);

	const activeBuckets = activeBucketsQuery.data ?? [];
	const archivedBuckets = (allBucketsQuery.data ?? []).filter(
		(bucket) => bucket.isArchived,
	);

	const isLoading = activeBucketsQuery.isPending || allBucketsQuery.isPending;
	const hasError = activeBucketsQuery.error || allBucketsQuery.error;

	const onCreateSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		await createBucketMutation.mutateAsync({
			name: createForm.name,
			currency: toOptionalString(createForm.currency),
			bucketType: toOptionalBucketType(createForm.bucketType),
			notes: toOptionalString(createForm.notes),
		});
		setCreateForm(DEFAULT_FORM);
	};

	const onEditSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!editingBucketId) return;

		await updateBucketMutation.mutateAsync({
			bucketId: editingBucketId,
			name: editForm.name,
			currency: toOptionalString(editForm.currency),
			bucketType: toOptionalBucketType(editForm.bucketType),
			notes: toOptionalString(editForm.notes),
		});

		setEditingBucketId(null);
		setEditForm(DEFAULT_FORM);
	};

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
			<header className="space-y-1">
				<h1 className="text-2xl font-semibold">مدیریت سبدها</h1>
				<p className="text-sm text-muted-foreground">
					ایجاد، ویرایش و بایگانی سبدهای سرمایه‌گذاری
				</p>
			</header>

			<Card>
				<CardHeader>
					<CardTitle>ایجاد سبد جدید</CardTitle>
					<CardDescription>
						برای سازمان‌دهی دارایی‌ها یک سبد جدید اضافه کنید.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form className="space-y-4" onSubmit={onCreateSubmit}>
						<div className="grid gap-4 md:grid-cols-2">
							<div className="space-y-2">
								<Label htmlFor={createNameId}>نام سبد</Label>
								<Input
									id={createNameId}
									required
									value={createForm.name}
									onChange={(event) =>
										setCreateForm((prev) => ({
											...prev,
											name: event.target.value,
										}))
									}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor={createCurrencyId}>ارز مبنا</Label>
								<Input
									id={createCurrencyId}
									placeholder="مثلاً IRT"
									value={createForm.currency}
									onChange={(event) =>
										setCreateForm((prev) => ({
											...prev,
											currency: event.target.value,
										}))
									}
								/>
							</div>
							<div className="space-y-2">
								<Label>نوع سبد</Label>
								<Select
									value={createForm.bucketType}
									onValueChange={(value) =>
										setCreateForm((prev) => ({
											...prev,
											bucketType: value as BucketType | "none",
										}))
									}
								>
									<SelectTrigger className="w-full">
										<SelectValue placeholder="انتخاب نوع (اختیاری)" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="none">بدون نوع</SelectItem>
										<SelectItem value="exchange">صرافی</SelectItem>
										<SelectItem value="bank">بانک</SelectItem>
										<SelectItem value="wallet">کیف پول</SelectItem>
										<SelectItem value="vault">گاوصندوق</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2 md:col-span-2">
								<Label htmlFor={createNotesId}>یادداشت</Label>
								<Textarea
									id={createNotesId}
									placeholder="توضیح کوتاه درباره این سبد"
									value={createForm.notes}
									onChange={(event) =>
										setCreateForm((prev) => ({
											...prev,
											notes: event.target.value,
										}))
									}
								/>
							</div>
						</div>
						<Button disabled={createBucketMutation.isPending} type="submit">
							{createBucketMutation.isPending ? "در حال ایجاد..." : "ایجاد سبد"}
						</Button>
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
										<div className="flex flex-wrap items-center gap-2">
											{bucket.bucketType ? (
												<Badge variant="outline">
													{bucketTypeLabels[bucket.bucketType]}
												</Badge>
											) : null}
											{bucket.currency ? (
												<Badge variant="secondary">{bucket.currency}</Badge>
											) : null}
										</div>
									</div>
									<div className="flex flex-wrap gap-2">
										<Button
											variant="outline"
											onClick={() => {
												setEditingBucketId(bucket._id);
												setEditForm({
													name: bucket.name,
													currency: bucket.currency ?? "",
													bucketType: bucket.bucketType ?? "none",
													notes: bucket.notes ?? "",
												});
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
													setEditForm(DEFAULT_FORM);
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
						<form className="space-y-4" onSubmit={onEditSubmit}>
							<div className="grid gap-4 md:grid-cols-2">
								<div className="space-y-2">
									<Label htmlFor={editNameId}>نام سبد</Label>
									<Input
										id={editNameId}
										required
										value={editForm.name}
										onChange={(event) =>
											setEditForm((prev) => ({
												...prev,
												name: event.target.value,
											}))
										}
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor={editCurrencyId}>ارز مبنا</Label>
									<Input
										id={editCurrencyId}
										value={editForm.currency}
										onChange={(event) =>
											setEditForm((prev) => ({
												...prev,
												currency: event.target.value,
											}))
										}
									/>
								</div>
								<div className="space-y-2">
									<Label>نوع سبد</Label>
									<Select
										value={editForm.bucketType}
										onValueChange={(value) =>
											setEditForm((prev) => ({
												...prev,
												bucketType: value as BucketType | "none",
											}))
										}
									>
										<SelectTrigger className="w-full">
											<SelectValue placeholder="انتخاب نوع (اختیاری)" />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value="none">بدون نوع</SelectItem>
											<SelectItem value="exchange">صرافی</SelectItem>
											<SelectItem value="bank">بانک</SelectItem>
											<SelectItem value="wallet">کیف پول</SelectItem>
											<SelectItem value="vault">گاوصندوق</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className="space-y-2 md:col-span-2">
									<Label htmlFor={editNotesId}>یادداشت</Label>
									<Textarea
										id={editNotesId}
										value={editForm.notes}
										onChange={(event) =>
											setEditForm((prev) => ({
												...prev,
												notes: event.target.value,
											}))
										}
									/>
								</div>
							</div>
							<div className="flex flex-wrap gap-2">
								<Button disabled={updateBucketMutation.isPending} type="submit">
									{updateBucketMutation.isPending
										? "در حال ذخیره..."
										: "ذخیره تغییرات"}
								</Button>
								<Button
									variant="outline"
									type="button"
									onClick={() => {
										setEditingBucketId(null);
										setEditForm(DEFAULT_FORM);
									}}
								>
									انصراف
								</Button>
							</div>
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
