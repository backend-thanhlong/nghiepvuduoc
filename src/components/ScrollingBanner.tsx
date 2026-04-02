import React from 'react';

export default function ScrollingBanner() {
    return (
        <div className="bg-yellow-100 py-2 overflow-hidden border-b border-yellow-200">
            <div className="w-full flex">
                <div className="animate-marquee whitespace-nowrap min-w-full">
                    <span className="text-blue-900 font-bold text-lg uppercase mx-4">
                        Cổng thông tin điện tử Phòng Nghiệp vụ Dược – Sở Y tế Thành phố Cần Thơ
                    </span>
                </div>
            </div>
        </div>
    );
}
