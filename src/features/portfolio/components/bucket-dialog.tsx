import { useConvexMutation } from "@convex-dev/react-query";
import { useMutation } from "@tanstack/react-query";
import type { FormEvent, ReactNode } from "react";
import { useEffect, useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { useAppForm } from "@/lib/forms/app-form";
import {
	createSchemaValidators,
	toOptionalTrimmedString,
} from "@/lib/forms/form-options";
import { api } from "../../../../convex/_generated/api";
import { DEFAULT_BUCKET_FORM } from "../constants";
import { bucketFormSchema } from "../schemas";
import type { Bucket } from "../types";
import { BucketFields } from "./bucket-fields";

type BucketDialogProps = {
	children: ReactNode;
	bucket?: Bucket | null;
	onSuccess?: () => void;
};

export function BucketDialog({
	children,
	bucket,
	onSuccess,
}: BucketDialogProps) {
	const [open, setOpen] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const isEdit = !!bucket;

	const createBucketMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.createBucket),
	});

	const updateBucketMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.updateBucket),
	});

	const form = useAppForm({
		defaultValues: DEFAULT_BUCKET_FORM,
		validators: createSchemaValidators(bucketFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setError(null);
			try {
				if (isEdit && bucket) {
					await updateBucketMutation.mutateAsync({
						bucketId: bucket._id,
						name: value.name,
						notes: toOptionalTrimmedString(value.notes),
					});
				} else {
					await createBucketMutation.mutateAsync({
						name: value.name,
						notes: toOptionalTrimmedString(value.notes),
					});
				}
				form.reset();
				setOpen(false);
				onSuccess?.();
			} catch (err) {
				if (err instanceof Error) {
					setError(err.message);
				} else {
					setError(
						isEdit
							? "خطا در ذخیره تغییرات. لطفاً دوباره تلاش کنید."
							: "خطا در ایجاد سبد. لطفاً دوباره تلاش کنید.",
					);
				}
			}
		},
	});

	// Populate form when editing and dialog opens
	useEffect(() => {
		if (bucket && open) {
			form.setFieldValue("name", bucket.name);
			form.setFieldValue("notes", bucket.notes ?? "");
		}
	}, [bucket, open, form]);

	const handleOpenChange = (newOpen: boolean) => {
		if (!newOpen) {
			setError(null);
			form.reset();
		}
		setOpen(newOpen);
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger>{children}</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{isEdit ? "ویرایش سبد" : "ایجاد سبد"}</DialogTitle>
					<DialogDescription>
						{isEdit && bucket
							? `در حال ویرایش: ${bucket.name}`
							: "برای سازمان‌دهی دارایی‌ها یک سبد جدید اضافه کنید."}
					</DialogDescription>
				</DialogHeader>
				<form
					className="space-y-4"
					onSubmit={(event: FormEvent<HTMLFormElement>) => {
						event.preventDefault();
						event.stopPropagation();
						void form.handleSubmit();
					}}
				>
					<BucketFields
						form={form}
						nameLabel="نام سبد"
						notesLabel="یادداشت"
						notesPlaceholder="توضیح کوتاه درباره این سبد"
					/>
					{error ? <FieldError errors={[{ message: error }]} /> : null}
					<form.AppForm>
						<form.SubmitButton
							pendingContent={isEdit ? "در حال ذخیره..." : "در حال ایجاد..."}
						>
							{isEdit ? "ذخیره تغییرات" : "ایجاد سبد"}
						</form.SubmitButton>
					</form.AppForm>
				</form>
			</DialogContent>
		</Dialog>
	);
}
