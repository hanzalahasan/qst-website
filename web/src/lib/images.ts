import type { CourseWithCategory } from "./types";

/**
 * Stock photos bundled in public/images/topics, used until staff upload a
 * course's own photo. All from Unsplash, free under the Unsplash License
 * (commercial use, no attribution required):
 *
 *   training     Vitaly Gariev      unsplash.com/photos/MWdcDtDTq9E
 *   team         Scott Blake        unsplash.com/photos/x-ghf9LjrVg
 *   heights      Tuaans             unsplash.com/photos/nDULbGdEwDM
 *   confined     Ben Wicks          unsplash.com/photos/ft_t7P46zrE
 *   fire         Jakub Żerdzicki    unsplash.com/photos/GCmVg5lztwI
 *   firstaid     Frederick Shaw     unsplash.com/photos/E2JjBMyxBVw
 *   food         Yanhao Fang        unsplash.com/photos/rHjzjwxDP2g
 *   iso          Vitaly Gariev      unsplash.com/photos/8k5j5z6ZYT4
 *   lifting      Mota Ehdaei        unsplash.com/photos/XurrCsAogpc
 *   electrical   Toolmash Expo      unsplash.com/photos/PkHf7BUWbtk
 *   driving      Mitchell Luo       unsplash.com/photos/YhoXp0AdEWc
 *   chemical     RephiLe water      unsplash.com/photos/cuqp2Jzz_lY
 *   welding      Rob Lambert        unsplash.com/photos/9Q_pLLP_jmA
 *   excavation   Defrino Maasy      unsplash.com/photos/jPsmNCgLghU
 *   health       Josh Olalde        unsplash.com/photos/X1P1_EDNnok
 *   environment  Jenya Shportiak    unsplash.com/photos/fhHM-VImMec
 */
export const topicImage = (topic: Topic) => `/images/topics/${topic}.jpg`;

type Topic =
  | "training"
  | "team"
  | "heights"
  | "confined"
  | "fire"
  | "firstaid"
  | "food"
  | "iso"
  | "lifting"
  | "electrical"
  | "driving"
  | "chemical"
  | "welding"
  | "excavation"
  | "health"
  | "environment";

/** First match wins: a word in the course slug picks the closest photo. */
const BY_KEYWORD: [RegExp, Topic][] = [
  [/first-aid|cpr|life-support|aed/, "firstaid"],
  [/fire|evacuation|emergency/, "fire"],
  [/haccp|food/, "food"],
  [/iso-/, "iso"],
  [/height|scaffold|mewp|elevated/, "heights"],
  [/confined|h2s|scba|gas-tester|permit-to-work/, "confined"],
  [/lifting|rigging|slinging|banksman|crane/, "lifting"],
  [/electrical|lock-out|loto/, "electrical"],
  [/driving|traffic/, "driving"],
  [/chemical|coshh/, "chemical"],
  [/welding/, "welding"],
  [/excavation|heavy-equipment/, "excavation"],
  [/environment|waste/, "environment"],
  [/management|behavioural|managing/, "team"],
  [/risk-assessment|jsa|accident/, "health"],
  [/induction|awareness/, "training"],
];

const BY_CATEGORY: Record<string, Topic> = {
  "health-and-safety": "health",
  "first-aid-and-fire-safety": "firstaid",
  "food-safety": "food",
  "iso-management-systems": "iso",
};

/** The course's uploaded photo, else the closest bundled stock photo. */
export function courseImage(course: Pick<CourseWithCategory, "slug" | "hero_image_url" | "category">) {
  if (course.hero_image_url) return { src: course.hero_image_url, uploaded: true };
  const topic =
    BY_KEYWORD.find(([re]) => re.test(course.slug))?.[1] ?? BY_CATEGORY[course.category.slug] ?? "training";
  return { src: topicImage(topic), uploaded: false };
}
