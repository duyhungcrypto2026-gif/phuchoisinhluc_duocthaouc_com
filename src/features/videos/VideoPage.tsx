import { site } from "../../../shared/site";
import { videos } from "../../../shared/videos";
import { button } from "../../shared/ui/button";
import { PageHeader } from "../../shared/ui/PageHeader";
import { usePageTitle } from "../../shared/usePageTitle";
import { VideoGrid } from "./VideoCard";

export function VideoPage() {
  usePageTitle("Video nấu ăn");
  return (
    <>
      <PageHeader title="Video nấu ăn" lead="Món ăn thực dưỡng nấu tại nhà, từ kênh Thực Dưỡng Ngày Nay." />
      <div className="container-page pt-8">
        <VideoGrid videos={videos} />
        <p className="mt-8 max-w-2xl text-muted">{site.videoNotice}</p>
        <a href={site.youtube} target="_blank" rel="noreferrer" className={`mt-5 ${button.outline}`}>
          Mở kênh YouTube
        </a>
      </div>
    </>
  );
}
