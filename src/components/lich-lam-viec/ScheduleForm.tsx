'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createLichLamViec, updateLichLamViec, State } from '@/lib/actions/lich-lam-viec';
import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogFooter } from "@/components/ui/dialog";
import { formatDateTimeLocalInputValue } from '@/lib/utils/date-server';

function SubmitButton({ isEditing }: { isEditing: boolean }) {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? (isEditing ? 'Đang cập nhật...' : 'Đang tạo...') : (isEditing ? 'Lưu thay đổi' : 'Tạo sự kiện')}
        </Button>
    );
}

interface ScheduleFormProps {
    event?: any; // If provided, we are editing
    onSuccess: () => void;
    onCancel: () => void;
    initialDate?: Date;
}

export default function ScheduleForm({ event, onSuccess, onCancel, initialDate }: ScheduleFormProps) {
    const initialState: State = { message: null, errors: {} };
    const updateWithId = event ? updateLichLamViec.bind(null, event.id) : null;
    // @ts-ignore
    const [state, formAction] = useActionState(event ? updateWithId : createLichLamViec, initialState);

    // Initial values
    const [start, setStart] = useState(
        event?.batDau
            ? formatDateTimeLocalInputValue(event.batDau)
            : initialDate
                ? formatDateTimeLocalInputValue(new Date(initialDate.getFullYear(), initialDate.getMonth(), initialDate.getDate(), 8, 0))
                : ''
    );
    const [end, setEnd] = useState(
        event?.ketThuc
            ? formatDateTimeLocalInputValue(event.ketThuc)
            : initialDate
                ? formatDateTimeLocalInputValue(new Date(initialDate.getFullYear(), initialDate.getMonth(), initialDate.getDate(), 9, 0))
                : ''
    );

    useEffect(() => {
        if (state.success) {
            onSuccess();
        }
    }, [state.success, onSuccess]);

    return (
        <form action={formAction} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tieuDe" className="text-right">
                    Tiêu đề *
                </Label>
                <Input
                    id="tieuDe"
                    name="tieuDe"
                    defaultValue={event?.tieuDe}
                    className="col-span-3"
                    required
                />
            </div>
            {state.errors?.tieuDe && <p className="text-red-500 text-sm ml-auto">{state.errors.tieuDe}</p>}

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="batDau" className="text-right">
                    Bắt đầu *
                </Label>
                <Input
                    id="batDau"
                    name="batDau"
                    type="datetime-local"
                    value={start}
                    onChange={(e) => setStart(e.target.value)}
                    className="col-span-3"
                    required
                />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="ketThuc" className="text-right">
                    Kết thúc *
                </Label>
                <Input
                    id="ketThuc"
                    name="ketThuc"
                    type="datetime-local"
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                    className="col-span-3"
                    required
                />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="diaDiem" className="text-right">
                    Địa điểm
                </Label>
                <Input
                    id="diaDiem"
                    name="diaDiem"
                    defaultValue={event?.diaDiem}
                    className="col-span-3"
                />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="thanhPhan" className="text-right">
                    Thành phần
                </Label>
                <Input
                    id="thanhPhan"
                    name="thanhPhan"
                    defaultValue={event?.thanhPhan}
                    className="col-span-3"
                    placeholder="VD: Giám đốc, Trưởng khoa,..."
                />
            </div>

            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="noiDung" className="text-right">
                    Nội dung
                </Label>
                <Textarea
                    id="noiDung"
                    name="noiDung"
                    defaultValue={event?.noiDung}
                    className="col-span-3"
                />
            </div>

            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Hủy
                </Button>
                <SubmitButton isEditing={!!event} />
            </DialogFooter>
            {state.message && <p className={`text-center text-sm ${state.success ? 'text-green-600' : 'text-red-500'}`}>{state.message}</p>}
        </form>
    );
}
