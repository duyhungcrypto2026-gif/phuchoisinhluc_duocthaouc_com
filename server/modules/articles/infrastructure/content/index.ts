import { anChayDuChat } from "./an-chay-du-chat";
import { anUongKhiBiDaiThaoDuong } from "./an-uong-khi-bi-dai-thao-duong";
import { baoQuanThucAnAnToan } from "./bao-quan-thuc-an-an-toan";
import { batDauAnNguCocNguyenHat } from "./bat-dau-an-ngu-coc-nguyen-hat";
import { beBatDauAnDam } from "./be-bat-dau-an-dam";
import { benhDoVirusVaKhangSinh } from "./benh-do-virus-va-khang-sinh";
import { boCongAnhTrongBep } from "./bo-cong-anh-trong-bep";
import { botCangThangBangHoiTho } from "./bot-cang-thang-bang-hoi-tho";
import { botMuoiMaVanNgon } from "./bot-muoi-ma-van-ngon";
import { buaAnCanBang } from "./bua-an-can-bang";
import { buaAnChoNguoiCaoTuoi } from "./bua-an-cho-nguoi-cao-tuoi";
import { buaAnChoTreDiHoc } from "./bua-an-cho-tre-di-hoc";
import { cacLoaiDauTrongBep } from "./cac-loai-dau-trong-bep";
import { canhRauCuDuongSinh } from "./canh-rau-cu-duong-sinh";
import { chamSocDaMun } from "./cham-soc-da-mun";
import { chamSocKhiViemMuiXoang } from "./cham-soc-khi-viem-mui-xoang";
import { chamSocKhopVaBenhGut } from "./cham-soc-khop-va-benh-gut";
import { chaoKeBiDo } from "./chao-ke-bi-do";
import { chatXoTrongBuaAn } from "./chat-xo-trong-bua-an";
import { diBoMoiNgay } from "./di-bo-moi-ngay";
import { dinhDuongKhiMangThai } from "./dinh-duong-khi-mang-thai";
import { docNhanThucPham } from "./doc-nhan-thuc-pham";
import { gauVaRungToc } from "./gau-va-rung-toc";
import { giacNguNgon } from "./giac-ngu-ngon";
import { giamTraoNguocDaDay } from "./giam-trao-nguoc-da-day";
import { giuXuongChacKhoe } from "./giu-xuong-chac-khoe";
import { hieuDungVeThucDuong } from "./hieu-dung-ve-thuc-duong";
import { khiBanHoacNguoiThanTramCam } from "./khi-ban-hoac-nguoi-than-tram-cam";
import { kiemTraThucPhamBaoVeSucKhoe } from "./kiem-tra-thuc-pham-bao-ve-suc-khoe";
import { meVaCacLoaiHat } from "./me-va-cac-loai-hat";
import { muoiMeItMan } from "./muoi-me-it-man";
import { nghiNgoiVaPhucHoi } from "./nghi-ngoi-va-phuc-hoi";
import { nhanBietDotQuy } from "./nhan-biet-dot-quy";
import { phongNamMocNguCoc } from "./phong-nam-moc-ngu-coc";
import { rauCuHapLuocXao } from "./rau-cu-hap-luoc-xao";
import { roiLoanCuongDuong } from "./roi-loan-cuong-duong";
import { rongBienVaIOt } from "./rong-bien-va-i-ot";
import { songKhoeChoTimMach } from "./song-khoe-cho-tim-mach";
import { suaDauNanhTaiNha } from "./sua-dau-nanh-tai-nha";
import { thucDonBonMua } from "./thuc-don-bon-mua";
import { traMu } from "./tra-mu";
import { tuyenGiapVaIOt } from "./tuyen-giap-va-i-ot";
import { ungThuPhatHienSomVaDinhDuong } from "./ung-thu-phat-hien-som-va-dinh-duong";
import { viKhuanHpDieuCanBiet } from "./vi-khuan-hp-dieu-can-biet";
import type { StoredArticle } from "../../application/ports";

/** Thứ tự ở đây là thứ tự hiển thị trong từng nhóm. */
export const articles: StoredArticle[] = [
  batDauAnNguCocNguyenHat,
  buaAnCanBang,
  chatXoTrongBuaAn,
  botMuoiMaVanNgon,
  anChayDuChat,
  thucDonBonMua,
  hieuDungVeThucDuong,
  cacLoaiDauTrongBep,
  rongBienVaIOt,
  meVaCacLoaiHat,
  traMu,
  boCongAnhTrongBep,
  chaoKeBiDo,
  canhRauCuDuongSinh,
  muoiMeItMan,
  suaDauNanhTaiNha,
  rauCuHapLuocXao,
  baoQuanThucAnAnToan,
  docNhanThucPham,
  phongNamMocNguCoc,
  kiemTraThucPhamBaoVeSucKhoe,
  diBoMoiNgay,
  giacNguNgon,
  botCangThangBangHoiTho,
  nghiNgoiVaPhucHoi,
  buaAnChoNguoiCaoTuoi,
  beBatDauAnDam,
  dinhDuongKhiMangThai,
  buaAnChoTreDiHoc,
  nhanBietDotQuy,
  anUongKhiBiDaiThaoDuong,
  chamSocKhopVaBenhGut,
  giuXuongChacKhoe,
  songKhoeChoTimMach,
  chamSocKhiViemMuiXoang,
  giamTraoNguocDaDay,
  viKhuanHpDieuCanBiet,
  tuyenGiapVaIOt,
  chamSocDaMun,
  gauVaRungToc,
  khiBanHoacNguoiThanTramCam,
  benhDoVirusVaKhangSinh,
  ungThuPhatHienSomVaDinhDuong,
  roiLoanCuongDuong,
];
