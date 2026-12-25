import { ABOUT } from "./about";
import { AFFILIATE } from "./affiliate";
import { ARTICLES } from "./articles";
import { CONTACT } from "./contact";
import { DISCOVER } from "./discover";
import { HEALTH } from "./health";
import { HOME } from "./home";
import { POLICIES } from "./policies";
import { SHOP } from "./shop";
import { SITE } from "./site";

// Every editable page, in the order of the admin's page list. Only the admin imports this file: storefront pages import
// their own content, so the others' texts aren't downloaded with them.
export const CONTENT_PAGES = [HOME, SHOP, ABOUT, HEALTH, ARTICLES, DISCOVER, AFFILIATE, CONTACT, POLICIES, SITE];
