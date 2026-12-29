import test from "node:test";
import assert from "node:assert/strict";
import { projectFiles, zipFiles } from "../src/export.js";
import { localReference } from "../src/pages.js";

test("Projektverweise trennen Datei, Suchteil und decodierte Sprungmarke", () => {
  assert.deepEqual(localReference("./kontakt.html?test=1#gr%C3%BCn"), { target:"kontakt.html", fragment:"grün" });
  assert.deepEqual(localReference("#zeiten", "garten.html"), { target:"garten.html", fragment:"zeiten" });
  assert.deepEqual(localReference("../garten.html#%GG"), { target:"../garten.html", fragment:"%GG" });
  assert.deepEqual(localReference("style.css?rev=1"), { target:"style.css", fragment:"" });
  for (const address of ["", "http://example.org/a.html", "//example.org/k.html", "/k.html", "mailto:a@b.de", "data:text/html,test"])
    assert.equal(localReference(address), null);
});

test("ZIP bewahrt auch unvollständiges HTML, Kommentare, Einrückung und Umlaute in allen Dateien", async () => {
  const d = { html: "<!-- Grüße -->\n    <h1>Garten", css: "/* äußere Regel */\np{width:3rem}", pages:[{name:"kontakt.html",html:"<P>  Bäume\n"}] };
  const files = projectFiles(d);
  assert.deepEqual(files, { "index.html":d.html,"style.css":d.css,"kontakt.html":d.pages[0].html });
  const bytes = Buffer.from(await zipFiles(files).arrayBuffer());
  let offset = 0;
  for (const [file, text] of Object.entries(files)) {
    assert.equal(bytes.readUInt32LE(offset), 0x04034b50);
    const size = bytes.readUInt32LE(offset+18), nameSize = bytes.readUInt16LE(offset+26);
    assert.equal(bytes.toString("utf8",offset+30,offset+30+nameSize),file);
    offset += 30+nameSize;
    assert.equal(bytes.toString("utf8",offset,offset+size),text);
    offset += size;
  }
});
