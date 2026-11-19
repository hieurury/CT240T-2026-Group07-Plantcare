import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../../store';
import { apiClient } from '../../services/apiClient';
import { normalizeImageUrl, type PlantDTO } from '../../services/gardenService';
import { ChevronRight, CheckCircle2, AlertTriangle, AlertCircle, Trees } from 'lucide-react';

export default function UserQuickStatus() {
    const { user } = useAuth();
    const userName = user?.fullName;
    const email = user?.email;
    const avatarUrl = normalizeImageUrl(user?.avatar_url);
    const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
    const [summary, setSummary] = useState<{
        email: string;
        plants: PlantDTO[];
        error: boolean;
    } | null>(null);

    useEffect(() => {
        if (!email) return;
        const controller = new AbortController();

        apiClient.get<PlantDTO[]>('/user-plants/my-plants', { signal: controller.signal })
            .then(({ data }) => {
                if (!controller.signal.aborted) {
                    setSummary({ email, plants: data.filter(plant => !plant.isDeleted), error: false });
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setSummary({ email, plants: [], error: true });
                }
            });

        return () => controller.abort();
    }, [email]);

    if (!email) return null;

    const currentSummary = summary?.email === email ? summary : null;
    const plants = currentSummary?.plants ?? [];
    const countLabel = (count: number) =>
        currentSummary && !currentSummary.error ? `${count} cây` : '—';
    const healthyCount = plants.filter(plant => plant.healthStatus === 'HEALTHY').length;
    const attentionCount = plants.filter(plant => plant.healthStatus === 'MONITORING').length;
    const infectedCount = plants.filter(plant => plant.healthStatus === 'DISEASED').length;

    return (
        <section className="py-3">
            <div className="bg-white rounded-xl border border-emerald-100 shadow-sm p-3.5 sm:p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-emerald-100 border-2 border-emerald-200 text-emerald-800 font-bold flex items-center justify-center shrink-0">
                        {avatarUrl && avatarUrl !== failedAvatarUrl ? (
                            <img
                                key={avatarUrl}
                                src={avatarUrl}
                                alt={`Ảnh đại diện của ${userName || 'bạn'}`}
                                className="w-full h-full object-cover"
                                onError={() => setFailedAvatarUrl(avatarUrl)}
                            />
                        ) : (userName ? userName.charAt(0).toUpperCase() : '—')}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-[#064e3b] text-xl">Chào {userName} 👋</span>
                        </div>
                        <p className="text-xs text-gray-500">Tóm tắt tình trạng vườn nhà của bạn hôm nay</p>
                        {!currentSummary && <p role="status" className="text-xs text-gray-500">Đang tải tình trạng vườn...</p>}
                        {currentSummary?.error && <p role="alert" className="text-xs text-rose-700">Không thể tải tình trạng vườn. Vui lòng tải lại trang để thử lại.</p>}
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center w-full md:w-auto text-xs font-semibold">
                    <div className="px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-300 flex items-center gap-3 text-[#064e3b]">
                        <Trees className="w-4 h-4 text-emerald-600" />
                        <span>Tổng theo dõi <br /> <strong className="text-[#064e3b] text-[16px]">{countLabel(plants.length)}</strong></span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-800">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Khỏe mạnh <br /> <strong className="text-emerald-900 text-[16px]">{countLabel(healthyCount)}</strong></span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-3 text-amber-800">
                        <AlertTriangle className="w-4 h-4 text-amber-600" />
                        <span>Cần chú ý <br /> <strong className="text-amber-900 text-[16px]">{countLabel(attentionCount)}</strong></span>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800">
                        <AlertCircle className="w-4 h-4 text-rose-600" />
                        <span>Nhiễm bệnh <br /> <strong className="text-rose-900 text-[16px]">{countLabel(infectedCount)}</strong></span>
                    </div>
                </div>

                <Link to="/my-garden" className="text-sm font-bold text-[#064e3b] hover:text-emerald-700 flex items-center gap-1 shrink-0 hover:underline">
                    <span>Đến vườn cây của tôi</span>
                    <ChevronRight className="w-4 h-4" />
                </Link>
            </div>
        </section>
    );
}
