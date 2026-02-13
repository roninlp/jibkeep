import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { Asset, AssetId, Bucket, BucketId, Transaction } from "../types";
import { formatNumber, formatTimestamp } from "../utils";

type TransactionsByBucketCardProps = {
	activeBuckets: Array<Bucket>;
	bucketOptions: Array<{ label: string; value: BucketId }>;
	selectedBucket: BucketId | null;
	onSelectBucket: (bucketId: BucketId) => void;
	transactions: Array<Transaction>;
	isPending: boolean;
	assetLookup: Record<AssetId, Asset>;
	deleteError: string | null;
	deletePending: boolean;
	onRemoveTransaction: (transactionId: Transaction["_id"]) => Promise<void>;
};

export function TransactionsByBucketCard({
	activeBuckets,
	bucketOptions,
	selectedBucket,
	onSelectBucket,
	transactions,
	isPending,
	assetLookup,
	deleteError,
	deletePending,
	onRemoveTransaction,
}: TransactionsByBucketCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>تاریخچه تراکنش‌ها بر اساس سبد</CardTitle>
				<CardDescription>
					تراکنش‌های هر سبد را جداگانه بررسی و مدیریت کنید.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3">
				{activeBuckets.length === 0 ? (
					<p className="text-sm text-muted-foreground">
						سبد فعالی برای نمایش تراکنش وجود ندارد.
					</p>
				) : (
					<>
						<div className="max-w-sm">
							<label className="mb-2 block text-sm font-medium">سبد</label>
							<Select
								value={selectedBucket ?? ""}
								onValueChange={(value) => onSelectBucket(value as BucketId)}
							>
								<SelectTrigger className="w-full">
									<SelectValue placeholder="سبد را انتخاب کنید" />
								</SelectTrigger>
								<SelectContent alignItemWithTrigger>
									{bucketOptions.map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						{isPending ? (
							<p className="text-sm text-muted-foreground">
								در حال بارگذاری تراکنش‌ها...
							</p>
						) : transactions.length > 0 ? (
							transactions.map((transaction) => {
								const transactionAsset = assetLookup[transaction.assetId];
								return (
									<div
										key={transaction._id}
										className="rounded-lg border p-4 flex flex-wrap items-start justify-between gap-3"
									>
										<div className="space-y-1">
											<p className="font-medium">
												{transaction.type === "buy" ? "خرید" : "فروش"}
												{transactionAsset?.name ?? "دارایی نامشخص"}
											</p>
											<p className="text-xs text-muted-foreground">
												{`تعداد ${formatNumber(transaction.quantity)} • قیمت ${formatNumber(transaction.price)}${transaction.fees !== undefined ? ` • کارمزد ${formatNumber(transaction.fees)}` : ""}`}
											</p>
											<p className="text-xs text-muted-foreground">
												{formatTimestamp(transaction.occurredAt)}
											</p>
											{transaction.notes ? (
												<p className="text-sm text-muted-foreground">
													{transaction.notes}
												</p>
											) : null}
										</div>
										<Button
											variant="destructive"
											disabled={deletePending}
											onClick={() => void onRemoveTransaction(transaction._id)}
										>
											حذف
										</Button>
									</div>
								);
							})
						) : (
							<p className="text-sm text-muted-foreground">
								برای این سبد تراکنشی ثبت نشده است.
							</p>
						)}
					</>
				)}
				{deleteError ? (
					<FieldError errors={[{ message: deleteError }]} />
				) : null}
			</CardContent>
		</Card>
	);
}
