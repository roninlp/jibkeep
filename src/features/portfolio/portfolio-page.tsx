import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyTitle,
} from "@/components/ui/empty";
import { api } from "../../../convex/_generated/api";
import { AssetDialog } from "./components/asset-dialog";
import { AssetPerformanceList } from "./components/asset-performance-list";
import { BucketDialog } from "./components/bucket-dialog";
import { PortfolioHeader } from "./components/portfolio-header";
import { TransactionDialog } from "./components/transaction-dialog";
import { getAssetCategoryLabel } from "./utils";

export function PortfolioPage() {
	const { data: activeBuckets = [] } = useSuspenseQuery(
		convexQuery(api.portfolio.listActiveBuckets, {}),
	);
	const { data: assets = [] } = useSuspenseQuery(
		convexQuery(api.portfolio.listAssets, {}),
	);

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

	return (
		<main className="mx-auto max-w-6xl space-y-6 p-6">
			<PortfolioHeader />

			<div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
				<aside className="space-y-6">
					<Card>
						<CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
							<CardTitle>سبدها</CardTitle>
							<BucketDialog>
								<Button>ایجاد سبد</Button>
							</BucketDialog>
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
											<BucketDialog bucket={bucket}>
												<Button variant="outline" size="sm">
													ویرایش
												</Button>
											</BucketDialog>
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
							<AssetDialog>
								<Button>ایجاد دارایی</Button>
							</AssetDialog>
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
											<AssetDialog asset={asset}>
												<Button variant="outline" size="sm">
													ویرایش
												</Button>
											</AssetDialog>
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
					<AssetPerformanceList />

					<Card>
						<CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
							<CardTitle>خرید دارایی</CardTitle>
							<TransactionDialog
								bucketOptions={bucketOptions}
								assetOptions={assetOptions}
								hasRequiredData={hasRequiredTransactionData}
							>
								<Button disabled={!hasRequiredTransactionData}>ثبت خرید</Button>
							</TransactionDialog>
						</CardHeader>
						<CardContent className="text-sm text-muted-foreground">
							{hasRequiredTransactionData
								? "فرم خرید در پنجره جداگانه باز می‌شود تا صفحه اصلی خلوت بماند."
								: "برای ثبت خرید، ابتدا حداقل یک سبد فعال و یک دارایی ایجاد کنید."}
						</CardContent>
					</Card>
				</section>
			</div>
		</main>
	);
}
