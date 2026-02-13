import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import type { Asset, AssetId, Bucket, BucketId, Transaction } from "../types";
import { formatNumber, formatTimestamp } from "../utils";

type TransactionsByAssetCardProps = {
	assets: Array<Asset>;
	assetOptions: Array<{ label: string; value: AssetId }>;
	selectedAsset: AssetId | null;
	onSelectAsset: (assetId: AssetId) => void;
	transactions: Array<Transaction>;
	isPending: boolean;
	bucketLookup: Record<BucketId, Bucket>;
};

export function TransactionsByAssetCard({
	assets,
	assetOptions,
	selectedAsset,
	onSelectAsset,
	transactions,
	isPending,
	bucketLookup,
}: TransactionsByAssetCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>تاریخچه تراکنش‌ها بر اساس دارایی</CardTitle>
				<CardDescription>
					نمایش تمام خرید/فروش‌های یک دارایی در سبدهای مختلف
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3">
				{assets.length === 0 ? (
					<p className="text-sm text-muted-foreground">
						دارایی‌ای برای نمایش تراکنش وجود ندارد.
					</p>
				) : (
					<>
						<div className="max-w-sm">
							<label className="mb-2 block text-sm font-medium">دارایی</label>
							<Select
								value={selectedAsset ?? ""}
								onValueChange={(value) => onSelectAsset(value as AssetId)}
							>
								<SelectTrigger className="w-full">
									<SelectValue placeholder="دارایی را انتخاب کنید" />
								</SelectTrigger>
								<SelectContent alignItemWithTrigger>
									{assetOptions.map((option) => (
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
								const transactionBucket = bucketLookup[transaction.bucketId];
								return (
									<div
										key={transaction._id}
										className="rounded-lg border p-4 space-y-1"
									>
										<p className="font-medium">
											{transaction.type === "buy" ? "خرید" : "فروش"}
											{`در ${transactionBucket?.name ?? "سبد نامشخص"}`}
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
								);
							})
						) : (
							<p className="text-sm text-muted-foreground">
								برای این دارایی تراکنشی ثبت نشده است.
							</p>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}
