import { Link } from 'react-router-dom';
import { Camera, UploadCloud, AlertCircle, ShieldCheck } from 'lucide-react';
import leafScanImg from '../../assets/plant-guide/cercospora-leaf-spot.jpg';

export default function AiDiagnosisShowcase() {
    return (
        <section className="py-8">
            <div className="bg-white rounded-xl border border-emerald-100 shadow-md p-6 sm:p-8 lg:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Cột trái */}
                    <div className="lg:col-span-6 space-y-5">
                        <div  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#064e3b] text-xs font-semibold">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Độ chính xác chuẩn lâm sàng nông học</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-[#064e3b] tracking-tight leading-tight">Không chắc chắn vấn đề cây đang gặp phải?</h2>
                        <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                            Tải ảnh lá cây để PlantCare hỗ trợ nhận diện bệnh tức thì với độ chính xác cao. 
                            Đưa ra phác đồ điều trị thực vật từng bước một cách chi tiết.
                        </p>

                        <div className="space-y-3 pt-1">
                            <div className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-[#064e3b] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">1</div>
                                <p className="text-sm text-gray-700 font-medium">Chụp cận cảnh vết ố, đốm nâu hoặc hiện tượng héo rũ trên lá</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-[#064e3b] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">2</div>
                                <p className="text-sm text-gray-700 font-medium">Mô hình thị giác máy tính quét nhận dạng 150+ loại khuẩn &amp; nấm</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-6 h-6 rounded-full bg-[#064e3b] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">3</div>
                                <p className="text-sm text-gray-700 font-medium">Hướng dẫn chữa trị sinh học và cách cách ly an toàn</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-3">
                            <Link to="/diagnose" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064e3b] hover:bg-[#043d2e] text-white font-semibold text-xs sm:text-sm shadow-md transition cursor-pointer">
                                <Camera className="w-4 h-4" />
                                <span>Chẩn đoán ngay</span>
                            </Link>
                            <Link to="/diagnose" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-[#064e3b] font-semibold text-xs sm:text-sm transition cursor-pointer">
                                <UploadCloud className="w-4 h-4 text-emerald-600" />
                                <span>Tải ảnh từ máy tính</span>
                            </Link>
                        </div>
                    </div>

                    {/* Cột phải */}
                    <div className="lg:col-span-6">
                        <div className="bg-[#f8fcf9] rounded-2xl border border-emerald-200/80 p-4 sm:p-5 shadow-xs">
                            <div className="relative rounded-xl overflow-hidden aspect-video bg-black/5">
                                <img src={leafScanImg} alt="Quét bệnh lá cây" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 border-2 border-dashed border-amber-700 m-3 rounded-lg pointer-events-none flex flex-col justify-between p-2">
                                    <div className="flex justify-between text-[10px] text-white bg-black/60 px-2 py-0.5 rounded backdrop-blur-xs font-mono">
                                        <span>AI Scanner V2</span>
                                        <span>Độ phân giải: 4K</span>
                                    </div>
                                    <div className="flex justify-between text-[10px] text-white bg-black/60 px-2 py-0.5 rounded font-mono">
                                        <span>Khớp mẫu: 96.8%</span>
                                        <span>Vùng tổn thương: 4.2%</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-3.5 p-3 rounded-xl bg-white border border-emerald-100 flex flex-col gap-2">
                                <div className="flex items-center justify-between">
                                    <div className="text-xs font-bold text-[#064e3b]">
                                        Kết quả phân tích sơ bộ: <span className="font-medium text-gray-700">Bệnh đốm lá Cercospora trên Monstera</span>
                                    </div>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                                        Cần xử lý trong 48h
                                    </span>
                                </div>
                                <div className="text-[11px] text-gray-500 flex items-start gap-1.5">
                                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                                    <span><strong>Khuyên dùng:</strong> Phun dung dịch baking soda pha loãng hoặc dầu Neem hữu cơ.</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}