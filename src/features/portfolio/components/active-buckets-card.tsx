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
import type { Bucket, BucketId } from "../types";

type ActiveBucketsCardProps = {
	buckets: Array<Bucket>;
	archivePending: boolean;
	onEdit: (bucket: Bucket) => void;
	onArchive: (bucketId: BucketId) => Promise<void>;
};

export function ActiveBucketsCard({
	buckets,
	archivePending,
	onEdit,
	onArchive,
}: ActiveBucketsCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>سبدهای فعال</CardTitle>
				<CardDescription>فهرست سبدهای قابل استفاده</CardDescription>
			</CardHeader>
			<CardContent className="space-y-3">
				{buckets.length === 0 ? (
					<Empty>
						<EmptyHeader>
							<EmptyTitle>سبدی ثبت نشده است</EmptyTitle>
							<EmptyDescription>
								برای شروع، یک سبد جدید ایجاد کنید.
							</EmptyDescription>
						</EmptyHeader>
					</Empty>
				) : (
					buckets.map((bucket) => (
						<div key={bucket._id} className="rounded-lg border p-4 space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-2">
								<div className="space-y-1">
									<p className="font-medium">{bucket.name}</p>
								</div>
								<div className="flex flex-wrap gap-2">
									<Button variant="outline" onClick={() => onEdit(bucket)}>
										ویرایش
									</Button>
									<Button
										variant="destructive"
										disabled={archivePending}
										onClick={() => void onArchive(bucket._id)}
									>
										بایگانی
									</Button>
								</div>
							</div>
							{bucket.notes ? (
								<p className="text-sm text-muted-foreground">{bucket.notes}</p>
							) : null}
						</div>
					))
				)}
			</CardContent>
		</Card>
	);
}
