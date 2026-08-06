'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createDonVi } from '@/lib/actions/don-vi';
import { useEffect, useRef } from 'react';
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
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

const initialState = {
    message: '',
    errors: undefined,
};

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending ? 'Đang lưu...' : 'Thêm mới'}
        </Button>
    );
}

export default function CreateDonViForm() {
    // @ts-ignore
    const [state, formAction] = useActionState(createDonVi, initialState);
    const formRef = useRef<HTMLFormElement>(null);

    useEffect(() => {
        if (state?.success && formRef.current) {
            formRef.current.reset();
        }
    }, [state?.success]);

    return (
        <Card className="mb-8">
            <CardHeader>
                <CardTitle>Thêm đơn vị mới</CardTitle>
            </CardHeader>
            <CardContent>
                <form ref={formRef} action={formAction} className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-2">
                        <Label htmlFor="maDonVi">Mã đơn vị *</Label>
                        <Input id="maDonVi" name="maDonVi" placeholder="Nhập mã đơn vị" required />
                        {state?.errors?.maDonVi && <p className="text-sm text-red-500">{state.errors.maDonVi}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tenDonVi">Tên đơn vị *</Label>
                        <Input id="tenDonVi" name="tenDonVi" placeholder="Nhập tên đơn vị" required />
                        {state?.errors?.tenDonVi && <p className="text-sm text-red-500">{state.errors.tenDonVi}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="loaiDonVi">Loại đơn vị</Label>
                        <Select name="loaiDonVi" defaultValue="Bệnh viện tuyến Thành phố">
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
                        <Label htmlFor="nhomTuChu">Nhóm tự chủ</Label>
                        <Input id="nhomTuChu" name="nhomTuChu" placeholder="Nhập nhóm tự chủ" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="diaChi">Địa chỉ</Label>
                        <Input id="diaChi" name="diaChi" placeholder="Nhập địa chỉ" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="nguoiPhuTrach">Người phụ trách</Label>
                        <Input id="nguoiPhuTrach" name="nguoiPhuTrach" placeholder="Nhập người phụ trách" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" name="email" placeholder="Nhập email" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="dienThoai">Điện thoại</Label>
                        <Input id="dienThoai" name="dienThoai" placeholder="Nhập điện thoại" />
                    </div>

                    <div className="col-span-full mt-2">
                        {state?.message && <p className={`mb-2 text-sm ${state.success ? 'text-green-600' : 'text-red-500'}`}>{state.message}</p>}
                        <SubmitButton />
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
