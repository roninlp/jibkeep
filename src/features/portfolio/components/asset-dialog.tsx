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
import { ASSET_CATEGORY_OPTIONS, DEFAULT_ASSET_FORM } from "../constants";
import { assetFormSchema } from "../schemas";
import type { Asset } from "../types";
import { AssetFields } from "./asset-fields";

type AssetDialogProps = {
	children: ReactNode;
	asset?: Asset | null;
	onSuccess?: () => void;
};

export function AssetDialog({ children, asset, onSuccess }: AssetDialogProps) {
	const [open, setOpen] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const isEdit = !!asset;

	const createAssetMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.createAsset),
	});

	const updateAssetMutation = useMutation({
		mutationFn: useConvexMutation(api.portfolio.updateAsset),
	});

	const form = useAppForm({
		defaultValues: DEFAULT_ASSET_FORM,
		validators: createSchemaValidators(assetFormSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setError(null);
			try {
				if (isEdit && asset) {
					await updateAssetMutation.mutateAsync({
						assetId: asset._id,
						name: value.name,
						category: value.category,
						unit: toOptionalTrimmedString(value.unit),
					});
				} else {
					await createAssetMutation.mutateAsync({
						name: value.name,
						category: value.category,
						unit: toOptionalTrimmedString(value.unit),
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
							? "خطا در ذخیره تغییرات دارایی. لطفاً دوباره تلاش کنید."
							: "خطا در ایجاد دارایی. لطفاً دوباره تلاش کنید.",
					);
				}
			}
		},
	});

	// Populate form when editing and dialog opens
	useEffect(() => {
		if (asset && open) {
			form.setFieldValue("name", asset.name);
			form.setFieldValue("category", asset.category);
			form.setFieldValue("unit", asset.unit ?? "");
		}
	}, [asset, open, form]);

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
					<DialogTitle>{isEdit ? "ویرایش دارایی" : "ایجاد دارایی"}</DialogTitle>
					<DialogDescription>
						{isEdit && asset
							? `در حال ویرایش: ${asset.name}`
							: "دارایی‌هایی که در سبدها استفاده می‌کنید را اضافه کنید."}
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
					<AssetFields form={form} categoryOptions={ASSET_CATEGORY_OPTIONS} />
					{error ? <FieldError errors={[{ message: error }]} /> : null}
					<form.AppForm>
						<form.SubmitButton
							pendingContent={isEdit ? "در حال ذخیره..." : "در حال ایجاد..."}
						>
							{isEdit ? "ذخیره تغییرات" : "ایجاد دارایی"}
						</form.SubmitButton>
					</form.AppForm>
				</form>
			</DialogContent>
		</Dialog>
	);
}
