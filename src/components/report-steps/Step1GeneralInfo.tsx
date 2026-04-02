'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Step1Data = {
    tuNgay: string;
    denNgay: string;
    tenCoSo: string;
    soVanBan: string;
    daiDienDonVi: string;
    ngayBaoCao: string;
};

type Props = {
    initialData?: Step1Data;
    onNext: (data: Step1Data) => void;
    userRole?: string;
    donViTen?: string;
};

export default function Step1GeneralInfo({ initialData, onNext, userRole, donViTen }: Props) {
    const [formData, setFormData] = useState<Step1Data>(
        initialData || {
            tuNgay: '',
            denNgay: '',
            // Auto-fill tenCoSo for USER role
            tenCoSo: userRole !== 'ADMIN' && donViTen ? donViTen : '',
            soVanBan: '',
            daiDienDonVi: '',
            ngayBaoCao: '', // Initialize empty to prevent hydration mismatch
        }
    );

    // Set default date on client side only
    useEffect(() => {
        if (!initialData && !formData.ngayBaoCao) {
            setFormData(prev => ({
                ...prev,
                ngayBaoCao: new Date().toISOString().split('T')[0]
            }));
        }
    }, []);

    const [errors, setErrors] = useState<Record<string, string>>({});

    const handleChange = (field: keyof Step1Data, value: string) => {
        setFormData({ ...formData, [field]: value });
        // Clear error when user types
        if (errors[field]) {
            setErrors({ ...errors, [field]: '' });
        }
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.tuNgay) newErrors.tuNgay = 'Vui lòng chọn ngày bắt đầu';
        if (!formData.denNgay) newErrors.denNgay = 'Vui lòng chọn ngày kết thúc';
        if (!formData.tenCoSo) newErrors.tenCoSo = 'Vui lòng nhập tên cơ sở';
        if (!formData.soVanBan) newErrors.soVanBan = 'Vui lòng nhập số văn bản';
        if (!formData.daiDienDonVi) newErrors.daiDienDonVi = 'Vui lòng nhập đại diện đơn vị';
        if (!formData.ngayBaoCao) newErrors.ngayBaoCao = 'Vui lòng chọn ngày báo cáo';

        // Validate date range
        if (formData.tuNgay && formData.denNgay) {
            if (new Date(formData.tuNgay) > new Date(formData.denNgay)) {
                newErrors.denNgay = 'Ngày kết thúc phải sau ngày bắt đầu';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (validate()) {
            onNext(formData);
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold">Bước 1: Thông tin chung</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Report Period */}
                <div className="space-y-2">
                    <Label htmlFor="tuNgay">Từ ngày *</Label>
                    <Input
                        id="tuNgay"
                        type="date"
                        value={formData.tuNgay}
                        onChange={(e) => handleChange('tuNgay', e.target.value)}
                        className={errors.tuNgay ? 'border-red-500' : ''}
                    />
                    {errors.tuNgay && <p className="text-sm text-red-500">{errors.tuNgay}</p>}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="denNgay">Đến ngày *</Label>
                    <Input
                        id="denNgay"
                        type="date"
                        value={formData.denNgay}
                        onChange={(e) => handleChange('denNgay', e.target.value)}
                        className={errors.denNgay ? 'border-red-500' : ''}
                    />
                    {errors.denNgay && <p className="text-sm text-red-500">{errors.denNgay}</p>}
                </div>

                {/* Facility Name */}
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="tenCoSo">Tên cơ sở *</Label>
                    <Input
                        id="tenCoSo"
                        type="text"
                        value={formData.tenCoSo}
                        onChange={(e) => handleChange('tenCoSo', e.target.value)}
                        placeholder="Nhập tên cơ sở khám, chữa bệnh"
                        className={errors.tenCoSo ? 'border-red-500' : ''}
                        disabled={userRole !== 'ADMIN' && !!donViTen}
                    />
                    {userRole !== 'ADMIN' && donViTen && (
                        <p className="text-sm text-blue-600">
                            ℹ️ Tên cơ sở được tự động điền từ thông tin đơn vị của bạn
                        </p>
                    )}
                    {errors.tenCoSo && <p className="text-sm text-red-500">{errors.tenCoSo}</p>}
                </div>

                {/* Document Number */}
                <div className="space-y-2">
                    <Label htmlFor="soVanBan">Số *</Label>
                    <Input
                        id="soVanBan"
                        type="text"
                        value={formData.soVanBan}
                        onChange={(e) => handleChange('soVanBan', e.target.value)}
                        placeholder="Nhập số văn bản"
                        className={errors.soVanBan ? 'border-red-500' : ''}
                    />
                    {errors.soVanBan && <p className="text-sm text-red-500">{errors.soVanBan}</p>}
                </div>

                {/* Unit Representative */}
                <div className="space-y-2">
                    <Label htmlFor="daiDienDonVi">Đại diện đơn vị *</Label>
                    <Input
                        id="daiDienDonVi"
                        type="text"
                        value={formData.daiDienDonVi}
                        onChange={(e) => handleChange('daiDienDonVi', e.target.value)}
                        placeholder="Nhập tên đại diện đơn vị"
                        className={errors.daiDienDonVi ? 'border-red-500' : ''}
                    />
                    {errors.daiDienDonVi && <p className="text-sm text-red-500">{errors.daiDienDonVi}</p>}
                </div>

                {/* Report Date */}
                <div className="space-y-2">
                    <Label htmlFor="ngayBaoCao">Ngày báo cáo *</Label>
                    <Input
                        id="ngayBaoCao"
                        type="date"
                        value={formData.ngayBaoCao}
                        onChange={(e) => handleChange('ngayBaoCao', e.target.value)}
                        className={errors.ngayBaoCao ? 'border-red-500' : ''}
                    />
                    {errors.ngayBaoCao && <p className="text-sm text-red-500">{errors.ngayBaoCao}</p>}
                </div>
            </div>

            <div className="flex justify-end">
                <Button onClick={handleNext} className="bg-blue-600 hover:bg-blue-700">
                    Tiếp theo →
                </Button>
            </div>
        </div>
    );
}
