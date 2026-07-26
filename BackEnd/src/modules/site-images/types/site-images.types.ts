export interface SiteImagesShape {
  heroDark: string | null;
  heroLight: string | null;
  trainingCenter: string | null;
  sectionBg: string | null;
  emblem: string | null;
  commander0: string | null;
  commander1: string | null;
  commander2: string | null;
  commander3: string | null;
  commander4: string | null;
  gallery: string[];
}

export const DEFAULT_SITE_IMAGES: SiteImagesShape = {
  heroDark: "/assets/images/hero-military.jpg",
  heroLight: "/assets/images/hero-bg-light.jpg",
  trainingCenter: "/assets/images/training-center.jpg",
  sectionBg: "/assets/images/section-bg-texture.jpg",
  emblem: "/assets/images/military-emblem.png",
  commander0: "/assets/images/commander-0.jpg",
  commander1: "/assets/images/commander-1.jpg",
  commander2: null,
  commander3: null,
  commander4: null,
  gallery: [
    "/assets/images/gallery/gallery-1.jpg",
    "/assets/images/gallery/gallery-2.jpg",
    "/assets/images/gallery/gallery-3.jpg",
    "/assets/images/gallery/gallery-4.jpg",
    "/assets/images/gallery/gallery-5.jpg",
    "/assets/images/gallery/gallery-6.jpg",
    "/assets/images/gallery/gallery-7.jpg",
    "/assets/images/gallery/gallery-8.jpg",
    "/assets/images/gallery/gallery-9.jpg",
    "/assets/images/gallery/gallery-10.jpg",
    "/assets/images/gallery/gallery-11.jpg",
    "/assets/images/gallery/gallery-12.jpg",
  ],
};
