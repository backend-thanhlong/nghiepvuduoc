'use client';

import { useActionState, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { updateDonVi } from '@/lib/actions/don-vi';
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Pencil } from 'lucide-react';

interface DonVi {
    id: string;
    maDonVi: string;
    tenDonVi: string;
    nhomTuChu: string | null;
    loaiDonVi: string;
    diaChi: string | null;
    nguoiPhuTrach: string | null;
    email: string | null;
    dienThoai: string | null;
}

const initialState = {
    message: '',
    errors: undefined,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? 'Đang lưu...' : 'Cập nhật'}
        </Button>
    );
}

export default function EditDonViForm({ donVi }: { donVi: DonVi }) {
    const [open, setOpen] = useState(false);
    const [loaiDonVi, setLoaiDonVi] = useState(donVi.loaiDonVi);

    // @ts-ignore
    const [state, formAction] = useActionState(
        updateDonVi.bind(null, donVi.id),
        initialState
    );

    useEffect(() => {
        if (state?.success) {
            setOpen(false);
        }
    }, [state?.success]);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-900">
                    <Pencil className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Chỉnh sửa đơn vị</DialogTitle>
                </DialogHeader>
                <form action={formAction} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="edit-maDonVi">Mã đơn vị *</Label>
                        <Input
                            id="edit-maDonVi"
                            name="maDonVi"
                            defaultValue={donVi.maDonVi}
                            placeholder="Nhập mã đơn vị"
                            required
                        />
                        {state?.errors?.maDonVi && <p className="text-sm text-red-500">{state.errors.maDonVi}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-tenDonVi">Tên đơn vị *</Label>
                        <Input
                            id="edit-tenDonVi"
                            name="tenDonVi"
                            defaultValue={donVi.tenDonVi}
                            placeholder="Nhập tên đơn vị"
                            required
                        />
                        {state?.errors?.tenDonVi && <p className="text-sm text-red-500">{state.errors.tenDonVi}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-loaiDonVi">Loại đơn vị</Label>
                        <Select
                            name="loaiDonVi"
                            defaultValue={donVi.loaiDonVi}
                            onValueChange={setLoaiDonVi}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Chọn loại đơn vị" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Bệnh viện tuyến Thành phố">Bệnh viện tuyến Thành phố</SelectItem>
                                <SelectItem value="Bệnh viện trực thuộc Bộ/Ngành">Bệnh viện trực thuộc Bộ/Ngành</SelectItem>
                                <SelectItem value="Trung tâm y tế khu vực">Trung tâm y tế khu vực</SelectItem>
                                <SelectItem value="Trung tâm trực thuộc Sở Y tế">Trung tâm trực thuộc Sở Y tế</SelectItem>
                                <SelectItem value="Y tế tư nhân">Y tế tư nhân</SelectItem>
                                <SelectItem value="Phòng Nghiệp vụ Dược">Phòng Nghiệp vụ Dược</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-nhomTuChu">Nhóm tự chủ</Label>
                        <Input
                            id="edit-nhomTuChu"
                            name="nhomTuChu"
                            defaultValue={donVi.nhomTuChu || ''}
                            placeholder="Nhập nhóm tự chủ"
                        />
                    </div>
                    <div className="col-span-full space-y-2">
                        <Label htmlFor="edit-diaChi">Địa chỉ</Label>
                        <Input
                            id="edit-diaChi"
                            name="diaChi"
                            defaultValue={donVi.diaChi || ''}
                            placeholder="Nhập địa chỉ"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-nguoiPhuTrach">Người phụ trách</Label>
                        <Input
                            id="edit-nguoiPhuTrach"
                            name="nguoiPhuTrach"
                            defaultValue={donVi.nguoiPhuTrach || ''}
                            placeholder="Nhập người phụ trách"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-email">Email</Label>
                        <Input
                            id="edit-email"
                            name="email"
                            defaultValue={donVi.email || ''}
                            placeholder="Nhập email"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-dienThoai">Điện thoại</Label>
                        <Input
                            id="edit-dienThoai"
                            name="dienThoai"
                            defaultValue={donVi.dienThoai || ''}
                            placeholder="Nhập điện thoại"
                        />
                    </div>

                    <div className="col-span-full mt-2">
                        {state?.message && <p className={`mb-2 text-sm ${state.success ? 'text-green-600' : 'text-red-500'}`}>{state.message}</p>}
                        <div className="flex gap-2">
                            <SubmitButton />
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                                Hủy
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
