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
import { FieldError } from "@/components/ui/field";
import type { Asset, AssetCategory, AssetId } from "../types";
import { getAssetCategoryLabel } from "../utils";

type AssetsCardProps = {
	assets: Array<Asset>;
	deleteError: string | null;
	removePending: boolean;
	onRemove: (assetId: AssetId) => Promise<void>;
};

export function AssetsCard({
	assets,
	deleteError,
	removePending,
	onRemove,
}: AssetsCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>دارایی‌ها</CardTitle>
				<CardDescription>
					فهرست دارایی‌های قابل استفاده در ثبت تراکنش
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3">
				{assets.length === 0 ? (
					<Empty>
						<EmptyHeader>
							<EmptyTitle>دارایی‌ای ثبت نشده است</EmptyTitle>
							<EmptyDescription>
								ابتدا یک دارایی ایجاد کنید تا تراکنش‌ها را روی آن ثبت کنید.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					assets.map((asset) => (
						<div
							key={asset._id}
							className="rounded-lg border p-4 flex flex-wrap items-start justify-between gap-3"
						>
							<div className="space-y-1">
								<p className="font-medium">{asset.name}</p>
								<p className="text-xs text-muted-foreground">
									{getAssetCategoryLabel(asset.category as AssetCategory)}
									{asset.unit ? ` • ${asset.unit}` : ""}
								</p>
							</div>
							<Button
								variant="destructive"
								disabled={removePending}
								onClick={() => void onRemove(asset._id)}
							>
								حذف
							</Button>
						</div>
					))
				)}
				{deleteError ? (
					<FieldError errors={[{ message: deleteError }]} />
				) : null}
			</CardContent>
		</Card>
	);
}
