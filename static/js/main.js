$(function() {
    /* Fixed Header */
    var header = $("#header"),
        pageH = $("#page__fixed").innerHeight(),
        scrollOffset = $(window).scrollTop();
    checkScroll(scrollOffset);
    $(window).on("scroll", function() {
        scrollOffset = $(this).scrollTop();
        checkScroll(scrollOffset);
    });
    function checkScroll(scrollOffset) {
        if( scrollOffset >= pageH ) {
            header.addClass("fixed");
        } else {
            header.removeClass("fixed");
        }
    }
    /* Smooth scroll */
    $("[data-scroll]").on("click", function(event) {
        event.preventDefault();
        var $this = $(this),
            blockId = $this.data('scroll'),
            blockOffset = $(blockId).offset().top;
        $("#nav a").removeClass("active");
        $this.addClass("active");
        $("html, body").animate({
            scrollTop:  blockOffset
        }, 500);
    });
    /* Filter CARDS  */
    let filter = $("[data-filter]");
    filter.on("click", function(event) {
        event.preventDefault();
        let cat = $(this).data('filter');
        if(cat == 'all') {
            $("[data-cat]").removeClass("cards__hide");
        } else {
            $("[data-cat]").each(function() {
                let workCat = $(this).data('cat');
                if(workCat != cat) {
                    $(this).addClass('cards__hide');
                } else {
                    $(this).removeClass('cards__hide');
                }
            });
        }
    });
    /* Modal */
    const modalCall = $("[data-modal]");
    const modalClose = $("[data-close]");
    modalCall.on("click", function(event) {
        event.preventDefault();
        let $this = $(this);
        let modalId = $this.data('modal');
        $(modalId).addClass('show');
        $("body").addClass('modal__noscroll');
        setTimeout(function() {
            $(modalId).find(".modal__dialog").css({
                transform: "scale(1)"
            });
        }, 200);
        worksSlider.slick('setPosition');
    });
    modalClose.on("click", function(event) {
        event.preventDefault();
        let $this = $(this);
        let modalParent = $this.parents('.modal');
        modalParent.find(".modal__dialog").css({
            transform: "scale(0)"
        });
        setTimeout(function() {
            modalParent.removeClass('show');
            $("body").removeClass('modal__noscroll');
        }, 200);
    });
    $(".modal").on("click", function(event) {
        let $this = $(this);
        $this.find(".modal__dialog").css({
            transform: "scale(0)"
        });
        setTimeout(function() {
            $this.removeClass('show');
            $("body").removeClass('modal__noscroll');
        }, 200);
    });
    $(".modal__dialog").on("click", function(event) {
        event.stopPropagation();
    });
});
/*Hide card*/
var ns6=document.getElementById&&!document.all?1:0
var head="display:''"
var folder=''
function card__hidden(curobj){
    folder=ns6?curobj.nextSibling.nextSibling.style:document.all[curobj.sourceIndex+1].style
    if (folder.display=="none")
        folder.display=""
    else
        folder.display="none"
}

function initGeorgianSpoilers(root = document.body) {
  if (!root) return;

  // Ищем текстовые узлы с грузинскими буквами и дефисом/тире
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  const textNodes = [];
  let node;

  while ((node = walker.nextNode())) {
    if (
      /[\u10A0-\u10FF]/.test(node.nodeValue) &&
      !node.parentElement.closest(".geo-processed, .geo-spoiler, .geo-toggle, script, style")
    ) {
      textNodes.push(node);
    }
  }

  // Регулярка: 1) грузинское слово/фраза, 2) дефис/тире, 3) транскрипция и перевод
  const lineRegex = /^([^\n]*[\u10A0-\u10FF][^\n]*?)\s+([-—])\s+(.+)$/;

  textNodes.forEach((textNode) => {
    const lines = textNode.nodeValue.split("\n");
    let hasMatch = false;
    const fragment = document.createDocumentFragment();

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      const match = trimmed.match(lineRegex);

      if (match) {
        hasMatch = true;
        const [, georgianPart, dash, hiddenPart] = match;

        const wrapper = document.createElement("span");
        wrapper.className = "geo-processed";

        // 1. Грузинское слово/фраза
        const geoSpan = document.createElement("span");
        geoSpan.textContent = georgianPart;

        // 2. Единая кликабельная плашка (дефис + скрытый текст)
        const spoilerBox = document.createElement("span");
        spoilerBox.className = "geo-spoiler";
        spoilerBox.title = "Нажмите, чтобы показать или скрыть перевод";

        const dashSpan = document.createElement("span");
        dashSpan.className = "geo-dash";
        dashSpan.textContent = dash + " ";

        const textSpan = document.createElement("span");
        textSpan.className = "geo-text";
        textSpan.textContent = hiddenPart;

        spoilerBox.append(dashSpan, textSpan);

        spoilerBox.addEventListener("click", (e) => {
          e.stopPropagation();
          spoilerBox.classList.toggle("revealed");
        });

        wrapper.append(geoSpan, spoilerBox);
        fragment.appendChild(wrapper);
      }

      if (index < lines.length - 1) {
        fragment.appendChild(document.createTextNode("\n"));
      }
    });

    if (hasMatch && textNode.parentNode) {
      textNode.parentNode.replaceChild(fragment, textNode);
    }
  });
}

// 1. Запуск при загрузке DOM и при полной загрузке страницы
document.addEventListener("DOMContentLoaded", () => initGeorgianSpoilers());
window.addEventListener("load", () => initGeorgianSpoilers());

// 2. Следим за динамическим добавлением текста (если он рендерится JS-скриптом)
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((addedNode) => {
      if (addedNode.nodeType === Node.ELEMENT_NODE) {
        initGeorgianSpoilers(addedNode);
      }
    });
  });
});

document.addEventListener("DOMContentLoaded", () => {
  observer.observe(document.body, { childList: true, subtree: true });
});
