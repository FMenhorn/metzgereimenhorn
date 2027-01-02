module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  // Markdown in assets/ (z. B. Bilder-README) nicht als Seite rendern:
  eleventyConfig.ignores.add("src/assets/**/*.md");
  // Decap CMS unter /admin: unverändert kopieren, nicht als Template rendern
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.ignores.add("src/admin/**");

  eleventyConfig.addWatchTarget("./src/assets/css/main.css");

  // Simple date filter
  eleventyConfig.addFilter("year", () => new Date().getFullYear());

  // Strukturierte Daten für Google (Start- und Kontaktseite)
  eleventyConfig.addFilter("businessLd", require("./lib/business-ld.js"));

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    templateFormats: ["njk", "html", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
