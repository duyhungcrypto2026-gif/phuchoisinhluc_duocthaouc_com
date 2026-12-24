import { anUongKhiBiDaiThaoDuong } from "./an-uong-khi-bi-dai-thao-duong";
import { batDauAnNguCocNguyenHat } from "./bat-dau-an-ngu-coc-nguyen-hat";
import { benhDoVirusVaKhangSinh } from "./benh-do-virus-va-khang-sinh";
import { boCongAnhTrongBep } from "./bo-cong-anh-trong-bep";
import { buaAnCanBang } from "./bua-an-can-bang";
import { canhRauCuDuongSinh } from "./canh-rau-cu-duong-sinh";
import { chamSocDaMun } from "./cham-soc-da-mun";
import { chamSocKhiViemMuiXoang } from "./cham-soc-khi-viem-mui-xoang";
import { chamSocKhopVaBenhGut } from "./cham-soc-khop-va-benh-gut";
import { gauVaRungToc } from "./gau-va-rung-toc";
import { giamTraoNguocDaDay } from "./giam-trao-nguoc-da-day";
import { giuXuongChacKhoe } from "./giu-xuong-chac-khoe";
import { hieuDungVeThucDuong } from "./hieu-dung-ve-thuc-duong";
import { khiBanHoacNguoiThanTramCam } from "./khi-ban-hoac-nguoi-than-tram-cam";
import { kiemTraThucPhamBaoVeSucKhoe } from "./kiem-tra-thuc-pham-bao-ve-suc-khoe";
import { nghiNgoiVaPhucHoi } from "./nghi-ngoi-va-phuc-hoi";
import { nhanBietDotQuy } from "./nhan-biet-dot-quy";
import { roiLoanCuongDuong } from "./roi-loan-cuong-duong";
import { songKhoeChoTimMach } from "./song-khoe-cho-tim-mach";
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
  thucDonBonMua,
  hieuDungVeThucDuong,
  nghiNgoiVaPhucHoi,
  traMu,
  boCongAnhTrongBep,
  canhRauCuDuongSinh,
  kiemTraThucPhamBaoVeSucKhoe,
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
