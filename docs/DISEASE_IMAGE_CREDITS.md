# Ghi công ảnh minh họa bệnh cây

Ảnh `sample_image_url` của các bệnh `DIS_ANTHRACNOSE`, `DIS_POWDERY_MILDEW`, `DIS_ROSE_BLACK_SPOT`,
`DIS_FUSARIUM_WILT`, `DIS_MEALYBUG`, `DIS_APHID`, `DIS_MOSAIC_VIRUS` lấy từ Wikimedia Commons và được lưu tại
Supabase Storage (bucket `avatars`, thư mục `diseases/`).

Các ảnh giấy phép CC BY / CC BY-SA bắt buộc ghi công tác giả khi hiển thị hoặc phân phối lại.

| Mã bệnh | Tác giả | Giấy phép | Nguồn |
|---|---|---|---|
| DIS_ANTHRACNOSE | Robert L. Anderson, USDA Forest Service, Bugwood.org | CC BY 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Colletotrichum_acutatum_1.jpg) |
| DIS_POWDERY_MILDEW | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Begonia_Powdery_mildew_(16112475571).jpg) |
| DIS_ROSE_BLACK_SPOT | giantcicada | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Diplocarpon_rosae_123701039.jpg) |
| DIS_FUSARIUM_WILT | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Banana_(%27Gros_Michel%27)_Fusarium_wilt,_experimentally_induced.jpg) |
| DIS_MEALYBUG | Sinikka Halme | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Citrus_mealybug_Planococcus_citrus_on_Clivia_miniata_03.jpg) |
| DIS_APHID | Alvesgaspar | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Aphids_September_2008-1.jpg) |
| DIS_MOSAIC_VIRUS | Plant pests and diseases (Wikimedia Commons) | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Papaya_(Carica_papaya)-_Leaf_mosaic_(Papaya_ringspot_virus,_PRSV).jpg) |

Ghi chú: ảnh `DIS_ANTHRACNOSE` đã được cắt bỏ dải mã định danh ở cạnh dưới ảnh gốc.

---

## Cập nhật: ảnh cho bệnh có sẵn và bài chăm sóc

Toàn bộ ảnh lưu tại Supabase Storage (bucket `avatars`): `diseases/<mã bệnh>.jpg` và `guides/<id bài>.jpg`.
URL được ghi vào cột `diseases.sample_image_url` để API (`GET /disease`) trả đúng ảnh ở mọi môi trường.
Bảng `guide_articles` và `GET /guides` đã được gỡ: cẩm nang chăm sóc nay dùng 14 loại cây của `plant_types`
(ảnh ở cột `default_image_url`). Nội dung 20 bài chăm sóc cũ được lưu ở `docs/legacy-care-guides.json`.

### Bảng `diseases`

| Mã bệnh | Tác giả | Giấy phép | Nguồn |
|---|---|---|---|
| DIS_ORN_ROOT_ROT | Jerzy Opioła | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Rhododendron-Phytophthora_Root_Rot_(2).jpg) |
| DIS_MONSTERA_BS | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Syngonium_bacterial_leaf_spot_(5684820776).jpg) |
| DIS_ORCHID_BLB | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Bacterial_blight_of_orchid_leaf_at_a_nursery_on_the_island_of_Hawaii_(8251192670).jpg) |
| DIS_BONSAI_RUST | Dhanalshyam | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Rust_Fungus_on_Leaf.jpg) |
| DIS_ADENIUM_SM | Rv at French Wikipedia | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Fumagine.jpg) |
| Pepper___Bacterial_spot | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Bacterial_leaf_spot_of_pepper_(Capsicum_sp.)_(43614805831).jpg) |
| Tomato___healthy | Mary O'Neill | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Vegetable_garden_at_Eisenhower_National_Historic_Site,_tomato_plants._(369a4bd2-5401-4339-82f2-7921b3037821).jpg) |
| PATHOLOGY_Bacterial_spot | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Hibiscus_Bacterial_lef_spot_(38749582434).jpg) |
| ADAPTED_Bacterial_spot_TEST_CAY_TRONG_MOI | Scot Nelson | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Hibiscus_Bacterial_leaf_spot_(19101655946).jpg) |
| HEALTHY_PLANT_CAY_TRAU_BA_DE_VUONG_KIM_CUONG | Daderot | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Philodendron_erubescens_-_Begonia_House_-_Wellington_Botanic_Garden_-_Wellington,_NZ_-_DSC09417.jpg) |
| Tomato___Early_blight | Dwight Sipler from Stow, MA, USA | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Early_blight_on_tomato_leaves_(7871930010).jpg) |
| Peach___healthy | Z3lvs | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Peach_Orchard_in_Oasis,_California_1_of_2.jpg) |
| Tomato___Tomato_mosaic_virus | sardinemachine (iNaturalist) | CC0 | [iNaturalist](https://www.inaturalist.org/observations/317371637) |
| HEALTHY_PLANT | Z3lvs | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Potted_plant_with_lobed_leaves_on_a_pebble_floor,_Lan_Su_Chinese_Garden.jpg) |
| ADAPTED_Bacterial_spot_DAU_TAY_CHAU_TREO | Jerzy Opioła | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Ramularia_grevilleana_a1.jpg) |

### Bài chăm sóc cũ (bảng `guide_articles` đã gỡ, lưu lại để giữ ghi công ảnh)

| Id bài | Tác giả | Giấy phép | Nguồn |
|---|---|---|---|
| cay-duong-xi-java | Abhik.Mazumdar.73 | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Java_Fern_Needle_-_Leptochilus_pteropus.jpg) |
| cay-ray-thuy-sinh-anubias | S.Tanaka | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Anubias_heterophylla..JPG) |
| cay-rong-duoi-cho | S.Tanaka | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Ceratophyllum_demersum_var.demersum..JPG) |
| cay-kim-quyt-bonsai | Daderot | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Citrus_japonica_(Fortunella_crassifolia)_-_Marie_Selby_Botanical_Gardens_-_Sarasota,_Florida_-_DSC01660.jpg) |
| cay-sanh-bonsai | Daderot | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ficus_microcarpa_-_Marie_Selby_Botanical_Gardens_-_Sarasota,_Florida_-_DSC01087.jpg) |
| cay-tung-la-han-bonsai | Zythème | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Podocarpus_macrophyllus_(Thunb)_Sweet,_1986.jpg) |
| cay-buoi-dien | Astari28 | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Jeruk_pomelo_1.jpg) |
| cay-chanh-day | Jeremy from Sydney, Australia | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Passionfruit_vine_(25288601394).jpg) |
| cay-oi-le | Fuadsyazwan (talk) | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Apple_Guava.jpg) |
| cay-bang-singapore | Agnes Trekker | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ficus_lyrata_348073320.jpg) |
| cay-co-lan-chi | W.carter | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Spider_plant_with_plantlets_and_flowers.jpg) |
| cay-kim-tien-zz-plant | Philsacor | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Zz_plant.jpg) |
| cay-lan-y-peace-lily | Christopher Hollis | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Peace_Lily,_Spathiphyllum_Genus_(modified).jpg) |
| cay-luoi-ho-snake-plant | David E Mead | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Snake_plant_(Sansevieria_trifasciata)_Waoleona_Buton_Island_03.jpg) |
| cay-phat-tai-dracaena | jkrup4 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Dracaena_fragrans_massangeana.jpg) |
| cay-thuong-xuan-ivy | GT1976 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:2018-01-12_(106)_Hedera_helix_(ivy)_at_Haltgraben_in_Frankenfels.jpg) |
| cay-trau-ba-pothos | FiorediCappero | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Pianta_Pothos.jpg) |
| cay-ngoc-bich-jade-plant | S.G.S. | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Jade_Plant,_Crassula_ovata_IMG_3632.jpg) |
| cay-sen-da-nau | Yercaud-elango | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Echeveria_hybrid-1-lady_seat-yercaud-salem-India.jpg) |
| cay-xuong-rong-tai-tho | P. Hughes | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Salta_Province_-_Opuntia_microdasys.jpg) |

Ghi chú:
- `DIS_MONSTERA_BS` đã được cắt bỏ dòng chữ/mã định danh in sẵn trên ảnh gốc.
- `DIS_ORN_ROOT_ROT` dùng ảnh gốc cây Đỗ quyên (Rhododendron) bị thối do Phytophthora, thay cho ảnh cây kava héo trước đây.
- `Tomato___Tomato_mosaic_virus` dùng ảnh lá cà chua khảm vàng do Tomato mosaic virus (iNaturalist, CC0). Quan sát này ở trạng thái `needs_id` (chưa được cộng đồng xác nhận); triệu chứng khớp điển hình của bệnh khảm.
- `ADAPTED_Bacterial_spot_DAU_TAY_CHAU_TREO` (dòng ẩn khỏi Cẩm nang, chỉ phục vụ AI) dùng ảnh lá dâu tây bị đốm lá do nấm Ramularia, thay cho ảnh giỏ dâu treo trước đây.
- `DIS_MONSTERA_BS` dùng ảnh Syngonium (cùng họ Ráy với Monstera) bị đốm lá do Xanthomonas.
- Ngày 2026-11-24: file ảnh của `Tomato___Early_blight`, `Tomato___Tomato_mosaic_virus` và `Pepper___Bacterial_spot` bị thiếu
  trong bucket `avatars` (URL trả lỗi 400, thẻ bệnh ở Cẩm nang vỡ ảnh). Đã tải lại đúng các ảnh nguồn ghi ở bảng trên
  (Early blight và Bacterial spot ớt: bản 900px từ Commons; virus khảm: ảnh `large` từ iNaturalist) lên
  `avatars/diseases/<mã bệnh>.jpg`; cột `sample_image_url` không đổi.

---

## Ảnh 14 loại cây (`plant_types.default_image_url`)

Ảnh đã thu nhỏ (cạnh dài tối đa 1024px, JPEG) và lưu tại Supabase Storage (bucket `avatars`): `guides/<tên>.jpg`.
URL khai báo trong `src/main/resources/plant-types-seed.json`; ảnh hiển thị ở trang Cẩm nang chăm sóc.
Tất cả lấy từ Wikimedia Commons, chỉ dùng giấy phép cho phép tái sử dụng kèm ghi công.

| Ảnh | Loại cây (`crop_code`) | Tác giả | Giấy phép | Nguồn |
|---|---|---|---|---|
| cay-ca-chua | TOMATO | Kolforn | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:-2019-07-29_Ripening_fruit_on_variety_%27Sub_Arctic_Plenty%27_Tomato_Plants,_Trimingham.JPG) |
| cay-ot | PEPPER | NPS | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Green_and_red_bell_peppers_growing_on_a_leafy_plant._(e4ebee26-ea15-4c22-a309-be03dcca0a28).JPG) |
| cay-khoai-tay | POTATO | Sciencia58 | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Potatoe_plant_(Solanum_tuberosum)_1.jpg) |
| cay-dau-tay | STRAWBERRY | Shixart1985 | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Strawberry_plants_with_ripe_and_unripe_fruit_growing_in_a_garden.jpg) |
| cay-ngo | CORN | W.carter | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Corn_in_a_field_by_Myrstigen_1.jpg) |
| cay-nho | GRAPE | Ian Schneider (Unsplash) | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:A_bunch_of_grapes_on_a_vine.jpg) |
| cay-tao | APPLE | AS Photography from Poland | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Fresh_ripe_apples_on_a_tree_(54015357813).jpg) |
| cay-dao | PEACH | Harry Van den Bulck | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Peach_tree_branch_with_fruits_(2).jpg) |
| cay-anh-dao | CHERRY | Gerda Arendt | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Ehrenbach,_ripe_cherries_on_tree.jpg) |
| cay-cam-quyt | ORANGE | Auli Raha | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Orange_Garden_in_Sittong,_Darjeeling.jpg) |
| cay-bi-do | SQUASH | George Chernilevsky | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Cucurbita_2011_G1.jpg) |
| cay-dau-nanh | SOYBEAN | H. Zell | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Glycine_max_003.JPG) |
| cay-viet-quat | BLUEBERRY | OHWiki (WT-shared, Wikivoyage) | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Blueray_Blueberry_Bush.JPG) |
| cay-mam-xoi | RASPBERRY | Tomwsulcer | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Wild_red_raspberry_plants_not_yet_mature_in_NJ.jpg) |

---

## Ảnh bổ sung cho 22 bệnh của 14 loại cây trồng (`diseases.sample_image_url`)

Trước đây các URL ảnh `diseases/<mã bệnh>.jpg` của nhóm bệnh theo cây của mô hình (cà chua, khoai tây, ngô, nho, táo...)
chưa có file trên Supabase Storage nên thẻ bị vỡ ảnh. Ảnh đã được bổ sung (thu nhỏ cạnh dài tối đa 1024px, JPEG) vào
`avatars/diseases/<mã bệnh>.jpg`, đúng đường dẫn đã lưu trong cột `sample_image_url`.

Bệnh `Tomato___Tomato_Yellow_Leaf_Curl_Virus` (xoăn vàng lá cà chua) không tìm được ảnh cà chua có giấy phép tự do
nên đã được gỡ khỏi trang Cẩm nang, bảng `diseases` và `diseases-seed.json`. Mã bệnh vẫn nằm trong danh sách lớp của
mô hình AI; nếu mô hình đoán ra lớp này, dòng tạm do AI tạo sẽ không hiển thị ở Cẩm nang.

| Mã bệnh | Tác giả | Giấy phép | Nguồn |
|---|---|---|---|
| Tomato___Bacterial_spot | dan_macneal | CC BY | [iNaturalist](https://www.inaturalist.org/observations/405279496) |
| Tomato___Late_blight | Dwight Sipler | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Late_blight_on_tomato_leaf_(7871756748).jpg) |
| Tomato___Leaf_Mold | Goldlocki | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:TomateBlattUnterseiteSamtfleckenCladosporiumfulvum.jpg) |
| Tomato___Septoria_leaf_spot | Wolan268 | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Tomato_septoria_leaf_spot_3006.jpg) |
| Tomato___Spider_mites | Clemson University - USDA Cooperative Extension Slide Series, Bugwood.org | CC BY 3.0 US | [Commons](https://commons.wikimedia.org/wiki/File:Solanum_lycopersicum_-_spider_mite_-Clemson_University_-_USDA.jpg) |
| Tomato___Target_Spot | Ken Pernezny, Gary Vallad, Abraham Fulmer (University of Florida) | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Corynespora_cassiicola_Ring-Spot_Symptoms_in_Tomato_Leaves.png) |
| Potato___Early_blight | AfroBrazilian | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Alternaria_solani_01.JPG) |
| Potato___Late_blight | Björn Andersson (SLU) | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Potato_Late_Blight.JPG) |
| Strawberry___Leaf_scorch | Rasbak | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Rode-vlekkenziekte_(Diplocarpon_earlianum).jpg) |
| Corn___Cercospora_leaf_spot | Daren Mueller, Iowa State University, Bugwood.org | CC BY 3.0 US | [Commons](https://commons.wikimedia.org/wiki/File:Gray_leaf_spot_Cercospora_zeae-maydis_5465607.png) |
| Corn___Common_rust | University of Georgia Plant Pathology, Bugwood.org | CC BY 3.0 US | [Commons](https://commons.wikimedia.org/wiki/File:Puccinia_sorghi_(07).jpg) |
| Corn___Northern_Leaf_Blight | Wanich Khampanich, Department of Agriculture, Thailand | CC BY 3.0 AU | [Commons](https://commons.wikimedia.org/wiki/File:Exserohilum_turcicum_on_Zea_mays.jpg) |
| Grape___Black_rot | Clemson University - USDA Cooperative Extension Slide Series, Bugwood.org | CC BY 3.0 US | [Commons](https://commons.wikimedia.org/wiki/File:Black_rot_on_grape.jpg) |
| Grape___Esca_(Black_Measles) | Bauer Karl | CC BY 3.0 AT | [Commons](https://commons.wikimedia.org/wiki/File:ESCA_Blattsymptom_1.JPG) |
| Grape___Leaf_blight | Annika Lindqvist | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Pseudocercospora_vitis_154983434.jpg) |
| Apple___Apple_scab | Jan Homann | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Apfelschorf_Baum.jpg) |
| Apple___Black_rot | Clemson University, Bugwood.org | CC BY 3.0 US | [Commons](https://commons.wikimedia.org/wiki/File:Botryosphaeria_obtusa.jpg) |
| Apple___Cedar_apple_rust | Littleinfo | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Cedar_apple_rust_on_crab_apple_leaf_upper_surface.JPG) |
| Peach___Bacterial_spot | Jerzy Opioła | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Xanthomonas_arboricola_pv._pruni_WF4.jpg) |
| Cherry___Powdery_mildew | sus_scrofa | CC BY | [iNaturalist](https://www.inaturalist.org/observations/302375608) |
| Orange___Haunglongbing | Florida Division of Plant Industry Archive, Bugwood.org | CC BY 3.0 US | [Commons](https://commons.wikimedia.org/wiki/File:Citrus_greening_UGA5201066.jpg) |
| Squash___Powdery_mildew | Schlaghecken Josef | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Zucchini_Echter-Mehltau_Schlaghecken.jpg) |

