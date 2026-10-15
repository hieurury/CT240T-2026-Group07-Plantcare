import type { DiseaseInfo } from '../types/ai-diagnosis';

export const mockDiseases: Record<string, DiseaseInfo> = {
  powdery_mildew: {
    diseaseCode: 'powdery_mildew',
    commonName: 'Bệnh phấn trắng',
    scientificName: 'Podosphaera pannosa',
    pathogenType: 'FUNGI',
    severityLevel: 'MEDIUM',
    symptoms: 'Xuất hiện lớp bột trắng xám bao phủ phiến lá, chồi non và cuống hoa. Lá non biến dạng, mép lá cong queo, khô cháy dần và rụng sớm.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1599687351724-dfa3c4ff81b1?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Cách ly chậu cây tối thiểu 1.5m khỏi các cây khỏe mạnh. Cắt tỉa toàn bộ lá và chồi nhiễm nấm nặng cho vào túi kín tiêu hủy (tuyệt đối không ủ làm phân hữu cơ). Khử trùng kéo cắt bằng cồn 70°.',
      step2Biological: 'Pha 5g baking soda (muối nở) + 5ml dầu ăn hoặc dầu neem (chất bám dính) + 1 lít nước sạch. Phun sương đều 2 mặt lá vào sáng sớm, chu kỳ 3 ngày/lần trong 2 tuần. Tưới nấm đối kháng Trichoderma vào gốc để củng cố hệ vi sinh đất.',
      step3Chemical: 'Nếu diện tích tổn thương vượt 50% tán lá hoặc thời tiết nồm ẩm kéo dài, phun luân phiên thuốc chứa hoạt chất Hexaconazole (Anvil 5SC) hoặc Difenoconazole với liều lượng 1ml/lít nước.'
    }
  },
  late_blight: {
    diseaseCode: 'late_blight',
    commonName: 'Bệnh mốc sương (Sương mai)',
    scientificName: 'Phytophthora infestans',
    pathogenType: 'FUNGI',
    severityLevel: 'CRITICAL',
    symptoms: 'Vết bệnh xuất hiện ở mép hoặc chóp lá ban đầu có màu xanh xám bóng như úng nước, sau lan rộng chuyển nâu sẫm hoặc đen. Khi ẩm ướt, mặt dưới lá xuất hiện lớp mốc trắng như sương muối.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1592150621744-aca64f48394a?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Cách ly khẩn cấp cây bệnh. Ngưng tưới nước lên tán lá, chỉ tưới ẩm gốc vào buổi sáng. Thu gom toàn bộ lá rụng và lá thối đem tiêu hủy xa khu vực trồng.',
      step2Biological: 'Phun chế phẩm sinh học dịch tỏi - ớt hoặc dung dịch Nano Bạc (nồng độ 50ppm) để diệt bào tử nấm. Bón bổ sung lân và kali hữu cơ tăng độ dày biểu bì lá.',
      step3Chemical: 'Sử dụng thuốc đặc trị chứa Metalaxyl hoặc Mancozeb (Ridomil Gold 68WG) liều lượng 2g/lít nước, phun ướt đều tán lá khi phát hiện chớm bệnh.'
    }
  },
  early_blight: {
    diseaseCode: 'early_blight',
    commonName: 'Bệnh đốm vòng',
    scientificName: 'Alternaria solani',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    symptoms: 'Các đốm tròn màu nâu đậm có các vòng tròn đồng tâm đặc trưng như bia bắn đạn. Vùng mô xung quanh vết bệnh thường bị vàng lá rồi khô giòn.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Tỉa bỏ các lá già phía dưới sát mặt đất nơi nấm bắt đầu tấn công. Dọn sạch tàn dư lá bệnh.',
      step2Biological: 'Phun tinh dầu neem nguyên chất (Neem oil) pha tỷ lệ 5ml + 2ml nước rửa chén hữu cơ / 1 lít nước ấm. Phun định kỳ 5 ngày/lần.',
      step3Chemical: 'Phun thuốc gốc đồng Copper Hydroxide hoặc Chlorothalonil nồng độ theo khuyến cáo nhà sản xuất.'
    }
  },
  anthracnose: {
    diseaseCode: 'anthracnose',
    commonName: 'Bệnh thán thư',
    scientificName: 'Colletotrichum gloeosporioides',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    symptoms: 'Đốm bệnh lõm xuống, hình tròn hoặc bất định màu nâu sẫm, viền màu đỏ tía hoặc vàng. Khi thời tiết ẩm ướt xuất hiện các ổ bào tử màu hồng phấn hoặc cam nhạt.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Cắt tỉa tạo độ thông thoáng cho tán lá. Vệ sinh dụng cụ cắt tỉa cẩn thận.',
      step2Biological: 'Sử dụng dịch chiết xuất từ nấm men hữu cơ hoặc nấm Chaetomium để ức chế nấm thán thư phát triển.',
      step3Chemical: 'Phun thuốc có hoạt chất Azoxystrobin (Amistar Top) hoặc Difenoconazole.'
    }
  },
  bacterial_wilt: {
    diseaseCode: 'bacterial_wilt',
    commonName: 'Bệnh héo xanh vi khuẩn',
    scientificName: 'Ralstonia solanacearum',
    pathogenType: 'BACTERIA',
    severityLevel: 'CRITICAL',
    symptoms: 'Cây héo rũ đột ngột vào ban ngày khi trời nắng gắt trong khi lá vẫn còn xanh. Đêm xuống cây có thể tươi lại nhưng sau 2-3 ngày toàn bộ cây chết rũ.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1588880331179-bc9b93a0cb5e?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Nhổ bỏ cây bệnh nặng kèm theo bầu đất xung quanh đem tiêu hủy ngay lập tức để tránh lây qua nguồn nước tưới.',
      step2Biological: 'Xử lý đất trồng bằng vôi bột khử trùng, tưới vi khuẩn đối kháng Bacillus subtilis hoặc Pseudomonas fluorescens.',
      step3Chemical: 'Sử dụng các kháng sinh nông nghiệp như Kasugamycin (Kasumin 2SL) tưới quanh gốc các cây lân cận để phòng ngừa lây nhiễm.'
    }
  },
  rice_blast: {
    diseaseCode: 'rice_blast',
    commonName: 'Bệnh đạo ôn lá',
    scientificName: 'Magnaporthe oryzae',
    pathogenType: 'FUNGI',
    severityLevel: 'HIGH',
    symptoms: 'Vết bệnh ban đầu là đốm nhỏ hình thoi, màu xám trắng ở giữa viền nâu đậm xung quanh. Nhiều vết bệnh liên kết làm lá cháy khô hoàn toàn.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Ngưng bón phân đạm ngay lập tức khi xuất hiện vết bệnh hình thoi.',
      step2Biological: 'Bón bổ sung phân silic tan chậm và phân kali để cứng cây, dày vách tế bào lá.',
      step3Chemical: 'Phun thuốc đặc trị đạo ôn có hoạt chất Tricyclazole (Beam 75WP) hoặc Isoprothiolane (Fuji-one 40EC).'
    }
  },
  citrus_greening: {
    diseaseCode: 'citrus_greening',
    commonName: 'Bệnh vàng lá gân xanh (Huanglongbing)',
    scientificName: 'Candidatus Liberibacter asiaticus',
    pathogenType: 'BACTERIA',
    severityLevel: 'CRITICAL',
    symptoms: 'Lá có màu vàng loang lổ không đều, gân lá vẫn giữ màu xanh đậm hoặc bị lồi gân, lá nhỏ hẹp và dựng đứng như tai thỏ.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Cắt bỏ cành bị vàng loang lổ. Kiểm soát chặt chẽ rầy chổng cánh (vật chủ trung gian truyền bệnh).',
      step2Biological: 'Phun dầu khoáng SK Enspray hoặc chế phẩm nấm ký sinh Beauveria bassiana để tiêu diệt rầy.',
      step3Chemical: 'Bổ sung vi lượng chelate (Kẽm, Magie, Mangan) qua lá để phục hồi chuyển hóa của cây.'
    }
  },
  healthy: {
    diseaseCode: 'healthy',
    commonName: 'Cây khỏe mạnh',
    scientificName: 'Plantae sana',
    pathogenType: 'NUTRIENT_DEFICIENCY',
    severityLevel: 'LOW',
    symptoms: 'Phiến lá bóng mượt, màu sắc đồng đều tự nhiên, không phát hiện vết đốm nấm hay côn trùng chích hút.',
    sampleImageUrl: 'https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=400&q=80',
    treatmentProtocol: {
      step1Mechanical: 'Duy trì vệ sinh mặt lá bằng cách lau bụi nhẹ nhàng hoặc phun sương thoáng mát.',
      step2Biological: 'Tưới nước định kỳ theo độ ẩm đất, bón phân hữu cơ vi sinh định kỳ 2-4 tuần/lần.',
      step3Chemical: 'Không cần sử dụng thuốc bảo vệ thực vật.'
    }
  }
};
