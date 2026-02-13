"use client";

import { CalendarIcon } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

type DatePickerProps = {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	id?: string;
	disabled?: boolean;
	className?: string;
	"aria-invalid"?: boolean;
};

function parseDateValue(value: string): Date | undefined {
	const [yearText, monthText, dayText] = value.split("-");
	const year = Number(yearText);
	const month = Number(monthText);
	const day = Number(dayText);

	if (
		!Number.isInteger(year) ||
		!Number.isInteger(month) ||
		!Number.isInteger(day)
	) {
		return undefined;
	}

	const date = new Date(year, month - 1, day);
	if (
		date.getFullYear() !== year ||
		date.getMonth() !== month - 1 ||
		date.getDate() !== day
	) {
		return undefined;
	}

	return date;
}

function toDateValue(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");

	return `${year}-${month}-${day}`;
}

function formatDateLabel(date: Date): string {
	return new Intl.DateTimeFormat("fa-IR", {
		year: "numeric",
		month: "long",
		day: "numeric",
	}).format(date);
}

function DatePicker({
	value,
	onChange,
	placeholder = "تاریخ را انتخاب کنید",
	id,
	disabled,
	className,
	...props
}: DatePickerProps) {
	const [open, setOpen] = React.useState(false);
	const containerRef = React.useRef<HTMLDivElement | null>(null);
	const selectedDate = parseDateValue(value);

	React.useEffect(() => {
		if (!open) {
			return;
		}

		const handlePointerDown = (event: MouseEvent) => {
			if (
				containerRef.current &&
				!containerRef.current.contains(event.target as Node)
			) {
				setOpen(false);
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		return () => document.removeEventListener("mousedown", handlePointerDown);
	}, [open]);

	return (
		<div ref={containerRef} className="relative">
			<Button
				id={id}
				type="button"
				variant="outline"
				className={cn("w-full justify-between font-normal", className)}
				onClick={() => setOpen((currentOpen) => !currentOpen)}
				disabled={disabled}
				{...props}
			>
				<span className={cn(!selectedDate && "text-muted-foreground")}>
					{selectedDate ? formatDateLabel(selectedDate) : placeholder}
				</span>
				<CalendarIcon className="size-4 text-muted-foreground" />
			</Button>
			{open ? (
				<div className="bg-popover text-popover-foreground absolute top-full z-50 mt-2 rounded-lg border shadow-md">
					<Calendar
						mode="single"
						selected={selectedDate}
						onSelect={(date) => {
							if (!date) {
								return;
							}
							onChange(toDateValue(date));
							setOpen(false);
						}}
						captionLayout="dropdown"
					/>
				</div>
			) : null}
		</div>
	);
}

export { DatePicker };
