export interface GiphyImage {
  url: string;
  width: string;
  height: string;
}

export interface GiphyGif {
  id: string;
  title: string;
  url: string;
  images: {
    fixed_width: GiphyImage;
    fixed_height: GiphyImage;
    original: GiphyImage;
    downsized: GiphyImage;
  };
  username: string;
  trending_datetime: string;
}

export interface GiphyResponse {
  data: GiphyGif[];
  meta: { status: number; msg: string };
  pagination: { total_count: number; count: number; offset: number };
}
