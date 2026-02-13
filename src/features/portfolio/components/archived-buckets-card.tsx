import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import type { Bucket, BucketId } from "../types";

type ArchivedBucketsCardProps = {
	buckets: Array<Bucket>;
	restorePending: boolean;
	onRestore: (bucketId: BucketId) => Promise<void>;
};

export function ArchivedBucketsCard({
	buckets,
	restorePending,
	onRestore,
}: ArchivedBucketsCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>سبدهای بایگانی‌شده</CardTitle>
				<CardDescription>
					این سبدها در جریان‌های جدید استفاده نمی‌شوند.
				</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3">
				{buckets.length === 0 ? (
					<p className="text-sm text-muted-foreground">
						سبد بایگانی‌شده‌ای وجود ندارد.
					</p>
				) : (
					buckets.map((bucket) => (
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
								disabled={restorePending}
								onClick={() => void onRestore(bucket._id)}
							>
								بازگردانی
							</Button>
						</div>
					))
				)}
			</CardContent>
		</Card>
	);
}
