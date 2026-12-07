import type { CmsPage, CmsState, MediaAsset, MediaFolder, Section } from "@/lib/types";

function section(partial: Pick<Section, "id" | "type" | "title"> & Partial<Section>): Section {
  return {
    hidden: false,
    subtitle: "",
    body: "",
    collection: "bestsellers",
    ctaLabel: "",
    ctaHref: "",
    tabs: [],
    banners: [],
    ...partial,
  };
}

function page(
  partial: Pick<CmsPage, "slug" | "title" | "description" | "group"> &
    Partial<Pick<CmsPage, "platform">> & {
      sections: Section[];
    },
): CmsPage {
  return {
    builtIn: true,
    status: "published",
    platform: "web",
    ...partial,
  };
}

function mediaFolders(): MediaFolder[] {
  return [
    { id: "folder-home", name: "Home", parentId: null, pageSlug: "home" },
    { id: "folder-home-banners", name: "Banners", parentId: "folder-home", pageSlug: "home" },
    { id: "folder-gifts", name: "Gifts", parentId: null, pageSlug: "gifts" },
    { id: "folder-app", name: "App home", parentId: null, pageSlug: "app-home" },
    { id: "folder-app-tiles", name: "Category tiles", parentId: "folder-app", pageSlug: "app-home" },
  ];
}

function mediaAssets(): MediaAsset[] {
  return [
    {
      id: "asset-festive",
      name: "Festive banner",
      kind: "image",
      url: "/media/festive-banner.svg",
      detail: "1920×800",
      folderId: "folder-home-banners",
    },
    {
      id: "asset-rakhi",
      name: "Rakhi tile",
      kind: "image",
      url: "/media/rakhi-tile.svg",
      detail: "1080×1080",
      folderId: "folder-home-banners",
    },
    {
      id: "asset-gift",
      name: "Gift set",
      kind: "image",
      url: "/media/gift-set.svg",
      detail: "1920×800",
      folderId: "folder-gifts",
    },
    {
      id: "asset-app-hero",
      name: "App hero",
      kind: "image",
      url: "/media/app-hero.svg",
      detail: "750×1000",
      folderId: "folder-app",
    },
    {
      id: "asset-logo",
      name: "Brand mark",
      kind: "image",
      url: "/media/brand-mark.svg",
      detail: "Uploaded directly",
      folderId: null,
    },
    {
      id: "asset-lookbook",
      name: "Gold lookbook",
      kind: "video",
      url: "/media/gold-lookbook.svg",
      detail: "0:18",
      folderId: null,
    },
  ];
}

export function createSeed(): CmsState {
  return {
    announcement: "Free shipping on prepaid orders",
    header: [
      {
        id: "nav-home",
        label: "Home",
        href: "/",
        pageSlug: "home",
        children: [],
      },
      {
        id: "nav-shop",
        label: "Shop",
        href: "/collections/bestsellers",
        pageSlug: "collection",
        children: [
          { id: "nav-demifine", label: "Demifine", href: "/demifine", pageSlug: "demifine" },
          { id: "nav-gold", label: "Gold", href: "/gold", pageSlug: "gold" },
          { id: "nav-gifts-child", label: "Gifts", href: "/gifts", pageSlug: "gifts" },
        ],
      },
      {
        id: "nav-offers",
        label: "Offers",
        href: "/offers",
        pageSlug: "offers",
        children: [],
      },
      {
        id: "nav-about",
        label: "About",
        href: "/about",
        pageSlug: "about",
        children: [],
      },
    ],
    footer: [
      {
        id: "foot-shop",
        heading: "Shop",
        links: [
          { id: "foot-demifine", label: "Demifine", href: "/demifine", pageSlug: "demifine" },
          { id: "foot-gold", label: "Gold", href: "/gold", pageSlug: "gold" },
          { id: "foot-gifts", label: "Gifts", href: "/gifts", pageSlug: "gifts" },
        ],
      },
      {
        id: "foot-help",
        heading: "Help",
        links: [
          { id: "foot-about", label: "About", href: "/about", pageSlug: "about" },
          { id: "foot-contact", label: "Contact", href: "/contact", pageSlug: null },
        ],
      },
      {
        id: "foot-company",
        heading: "Company",
        links: [
          { id: "foot-stores", label: "Stores", href: "/stores", pageSlug: null },
          { id: "foot-journal", label: "Journal", href: "/blogs", pageSlug: null },
        ],
      },
    ],
    mediaFolders: mediaFolders(),
    mediaAssets: mediaAssets(),
    offers: [
      { id: "offer-best", name: "Bestsellers, 30% off", code: "BEST30", detail: "Automatic on the bestsellers collection" },
      { id: "offer-ship", name: "Free shipping", code: "SHIP999", detail: "Orders over ₹999" },
      { id: "offer-rakhi", name: "Rakhi edit", code: "RAKHI", detail: "₹500 off gift sets" },
      { id: "offer-app", name: "App welcome", code: "HELLO10", detail: "10% off the first app order" },
    ],
    catalogue: [
      { id: "sku-lune", name: "Lune Ring", price: "₹2,490" },
      { id: "sku-mira", name: "Mira Necklace", price: "₹3,890" },
      { id: "sku-sol", name: "Sol Hoops", price: "₹1,990" },
      { id: "sku-aria", name: "Aria Bracelet", price: "₹2,790" },
    ],
    pages: [
      page({
        slug: "app-home",
        title: "Home",
        description: "App home tab",
        group: "home",
        platform: "app",
        sections: [
          section({
            id: "app-home-hero",
            type: "hero",
            title: "Jewellery, considered",
            banners: [{ id: "app-home-banner-1", name: "Festive edit", cdnUrl: "", href: "/gifts" }],
          }),
          section({
            id: "app-home-tiles",
            type: "category_tiles",
            title: "Shop by category",
            cardLayout: "carousel",
            cardVisibility: 2.5,
            cards: [
              { id: "app-card-1", name: "Rings", imageUrl: "", href: "/collections/rings" },
              { id: "app-card-2", name: "Necklaces", imageUrl: "", href: "/collections/necklaces" },
              { id: "app-card-3", name: "Earrings", imageUrl: "", href: "/collections/earrings" },
            ],
          }),
        ],
      }),
      page({
        slug: "app-shop",
        title: "Shop",
        description: "App shop tab",
        group: "home",
        platform: "app",
        sections: [
          section({
            id: "app-shop-grid",
            type: "product_grid",
            title: "New in",
            collection: "new-in",
          }),
        ],
      }),
      page({
        slug: "app-gifts",
        title: "Gifts",
        description: "App gifting tab",
        group: "campaign",
        platform: "app",
        sections: [
          section({
            id: "app-gifts-banner",
            type: "banner",
            title: "Gifts under ₹5,000",
            subtitle: "Ready to send.",
            ctaLabel: "Shop gifts",
            ctaHref: "/gifts",
          }),
        ],
      }),
      page({
        slug: "app-offers",
        title: "Offers",
        description: "App offers tab",
        group: "campaign",
        platform: "app",
        sections: [
          section({
            id: "app-offers-banner",
            type: "banner",
            title: "Up to 30% off",
            subtitle: "This week on bestsellers.",
            ctaLabel: "Shop offers",
            ctaHref: "/offers",
          }),
        ],
      }),
      page({
        slug: "app-account",
        title: "Account",
        description: "App account screen",
        group: "content",
        platform: "app",
        sections: [
          section({
            id: "app-account-text",
            type: "rich_text",
            title: "Your Palmonas account",
            body: "Orders, wishlist, and store credit live here.",
          }),
        ],
      }),
      page({
        slug: "home",
        title: "Home",
        description: "Default home tab",
        group: "home",
        sections: [
          section({
            id: "home-hero",
            type: "hero",
            title: "Jewellery, considered",
            subtitle: "Everyday pieces in demifine and gold.",
            ctaLabel: "Shop gifts",
            ctaHref: "/gifts",
            banners: [
              { id: "home-banner-1", name: "Festive edit", cdnUrl: "", href: "/gifts" },
              { id: "home-banner-2", name: "Demifine", cdnUrl: "", href: "/demifine" },
              { id: "home-banner-3", name: "Gold", cdnUrl: "", href: "/gold" },
            ],
          }),
          section({
            id: "home-tiles",
            type: "category_tiles",
            title: "Shop by category",
            subtitle: "Rings, necklaces, earrings, bracelets",
            cardLayout: "grid",
            cardVisibility: 2,
            cards: [
              { id: "home-card-1", name: "Rings", imageUrl: "", href: "/collections/rings" },
              { id: "home-card-2", name: "Necklaces", imageUrl: "", href: "/collections/necklaces" },
              { id: "home-card-3", name: "Earrings", imageUrl: "", href: "/collections/earrings" },
              { id: "home-card-4", name: "Bracelets", imageUrl: "", href: "/collections/bracelets" },
            ],
          }),
          section({
            id: "home-carousel",
            type: "product_carousel",
            title: "Bestsellers",
            collection: "bestsellers",
          }),
          section({
            id: "home-tabs",
            type: "product_tabs",
            title: "Most loved",
            tabs: ["Rings", "Necklaces", "Earrings"],
            collection: "bestsellers",
          }),
          section({
            id: "home-banner",
            type: "banner",
            title: "The festive edit",
            subtitle: "Gifting sets, ready to send.",
            ctaLabel: "Explore gifts",
            ctaHref: "/gifts",
          }),
        ],
      }),
      page({
        slug: "demifine",
        title: "Demifine",
        description: "Home tab for demifine jewellery",
        group: "home",
        sections: [
          section({
            id: "demifine-hero",
            type: "hero",
            title: "Demifine, every day",
            subtitle: "Light pieces with a fine finish.",
            ctaLabel: "Shop demifine",
            ctaHref: "/demifine",
          }),
          section({
            id: "demifine-grid",
            type: "product_grid",
            title: "New in demifine",
            collection: "demifine",
          }),
        ],
      }),
      page({
        slug: "gold",
        title: "Gold",
        description: "Home tab for gold jewellery",
        group: "home",
        sections: [
          section({
            id: "gold-hero",
            type: "hero",
            title: "Gold, kept close",
            subtitle: "Chains, hoops, and bands.",
            ctaLabel: "Shop gold",
            ctaHref: "/gold",
          }),
          section({
            id: "gold-carousel",
            type: "product_carousel",
            title: "Gold bestsellers",
            collection: "gold",
          }),
        ],
      }),
      page({
        slug: "gifts",
        title: "Gifts",
        description: "Campaign landing",
        group: "campaign",
        sections: [
          section({
            id: "gifts-hero",
            type: "hero",
            title: "Gifts she will wear",
            subtitle: "Sets under ₹5,000.",
            ctaLabel: "Shop the edit",
            ctaHref: "/gifts",
          }),
          section({
            id: "gifts-cards",
            type: "card_grid",
            title: "Shop by recipient",
            subtitle: "For her, for him, for the wedding",
          }),
          section({
            id: "gifts-grid",
            type: "product_grid",
            title: "Ready to gift",
            collection: "gifts",
          }),
        ],
      }),
      page({
        slug: "offers",
        title: "Offers",
        description: "Campaign landing",
        group: "campaign",
        sections: [
          section({
            id: "offers-banner",
            type: "banner",
            title: "Up to 30% off bestsellers",
            subtitle: "This week only.",
            ctaLabel: "View offers",
            ctaHref: "/offers",
          }),
          section({
            id: "offers-grid",
            type: "product_grid",
            title: "On offer",
            collection: "offers",
          }),
        ],
      }),
      page({
        slug: "rakhi",
        title: "Rakhi",
        description: "Campaign landing",
        group: "campaign",
        sections: [
          section({
            id: "rakhi-hero",
            type: "hero",
            title: "Rakhi, made to keep",
            subtitle: "Threads, charms, and a note.",
            ctaLabel: "Shop rakhi",
            ctaHref: "/rakhi",
          }),
          section({
            id: "rakhi-carousel",
            type: "product_carousel",
            title: "Rakhi edit",
            collection: "rakhi",
          }),
        ],
      }),
      page({
        slug: "about",
        title: "About",
        description: "Content page",
        group: "content",
        sections: [
          section({
            id: "about-text",
            type: "rich_text",
            title: "Made for everyday gold",
            body: "Palmonas designs jewellery that moves from morning to evening. This paragraph is edited in the CMS, not in the page code.",
          }),
          section({
            id: "about-cards",
            type: "card_grid",
            title: "Why Palmonas",
            subtitle: "Craft, wear, and care",
          }),
        ],
      }),
      page({
        slug: "collection",
        title: "Collection page",
        description: "Banner and rows around the product grid",
        group: "slot",
        sections: [
          section({
            id: "collection-banner",
            type: "banner",
            title: "Bestsellers",
            subtitle: "The pieces people reorder.",
          }),
          section({
            id: "collection-grid",
            type: "product_grid",
            title: "All products",
            collection: "bestsellers",
          }),
        ],
      }),
      page({
        slug: "product",
        title: "Product page",
        description: "Blocks under the buy box",
        group: "slot",
        sections: [
          section({
            id: "product-usp",
            type: "rich_text",
            title: "Free resizing and easy returns",
            body: "This block sits under the product details. Price and add to cart stay with the product API.",
          }),
          section({
            id: "product-recs",
            type: "product_carousel",
            title: "You may also like",
            collection: "bestsellers",
          }),
        ],
      }),
      page({
        slug: "cart",
        title: "Cart",
        description: "Strips around the cart",
        group: "slot",
        sections: [
          section({
            id: "cart-banner",
            type: "banner",
            title: "Add ₹500 more for free shipping",
            ctaLabel: "Continue shopping",
            ctaHref: "/",
          }),
          section({
            id: "cart-recs",
            type: "product_carousel",
            title: "Complete the look",
            collection: "bestsellers",
          }),
        ],
      }),
      page({
        slug: "wishlist",
        title: "Wishlist",
        description: "Empty state and recommendations",
        group: "slot",
        sections: [
          section({
            id: "wishlist-empty",
            type: "rich_text",
            title: "Nothing saved yet",
            body: "Heart a piece while you browse. This message is edited here.",
          }),
          section({
            id: "wishlist-recs",
            type: "product_carousel",
            title: "Start with these",
            collection: "bestsellers",
          }),
        ],
      }),
    ],
  };
}
