/* =====================================================
   SPORTZONE - main.js
   Giao diện lấy theo template Organi (Colorlib), chức năng viết lại cho website thể thao:
   danh mục, tìm kiếm, lọc, sắp xếp, phân trang, yêu thích, giỏ hàng, mã giảm giá,
   thanh toán, đăng nhập / đăng ký, đánh giá sản phẩm, blog, liên hệ.
   Dữ liệu lưu bằng localStorage (không cần backend).
   ===================================================== */
'use strict';

(function ($) {

    /* ---------- Tiện ích ---------- */
    const LS = {
        get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
    };
    const vnd = n => Number(n).toLocaleString('vi-VN') + '₫';
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const byId = id => PRODUCTS.find(p => p.id === Number(id));
    const catName = slug => (CATEGORIES.find(c => c.slug === slug) || {}).name || '';
    const param = k => new URLSearchParams(location.search).get(k);
    const chunk = (arr, n) => { const r = []; for (let i = 0; i < arr.length; i += n) r.push(arr.slice(i, i + n)); return r; };
    const fmtDate = s => { const d = new Date(s); return d.getDate() + ' tháng ' + (d.getMonth() + 1) + ', ' + d.getFullYear(); };
    const percent = p => p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    const priceHtml = p => p.oldPrice ? `${vnd(p.price)} <span>${vnd(p.oldPrice)}</span>` : vnd(p.price);
    const page = document.body.getAttribute('data-page');

    /* ---------- Thông báo nhỏ (toast) ---------- */
    function toast(msg, type) {
        let box = $('#sz-toasts');
        if (!box.length) box = $('<div id="sz-toasts"></div>').appendTo('body');
        const t = $(`<div class="sz-toast ${type || 'ok'}"><i class="fa ${type === 'err' ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${msg}</div>`).appendTo(box);
        setTimeout(() => t.addClass('show'), 20);
        setTimeout(() => { t.removeClass('show'); setTimeout(() => t.remove(), 300); }, 2600);
    }

    /* ---------- Kho dữ liệu: giỏ hàng, yêu thích, mã giảm giá ---------- */
    const getCart = () => LS.get('sz_cart', []);
    const saveCart = c => { LS.set('sz_cart', c); updateHeader(); };
    const getWish = () => LS.get('sz_wish', []);
    const COUPONS = {
        SPORT10: { label: 'Giảm 10% tổng đơn', type: 'pct', value: 10 },
        GIAM50K: { label: 'Giảm 50.000₫', type: 'amt', value: 50000 },
        FREESHIP: { label: 'Miễn phí vận chuyển', type: 'ship', value: 0 }
    };
    const getCoupon = () => LS.get('sz_coupon', '');

    function cartLines() {
        return getCart().map(l => ({ ...l, p: byId(l.id) })).filter(l => l.p);
    }
    function totals() {
        const lines = cartLines();
        const sub = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
        const cp = COUPONS[getCoupon()];
        let discount = 0;
        if (cp && cp.type === 'pct') discount = Math.round(sub * cp.value / 100);
        if (cp && cp.type === 'amt') discount = Math.min(sub, cp.value);
        let ship = (sub === 0 || sub >= SHOP.freeShipFrom || (cp && cp.type === 'ship')) ? 0 : SHOP.shipFee;
        return { lines, sub, discount, ship, total: sub - discount + ship, count: lines.reduce((s, l) => s + l.qty, 0) };
    }
    function addToCart(id, qty, size) {
        const p = byId(id); if (!p) return;
        if (p.sizes && !size) { size = p.sizes[Math.floor(p.sizes.length / 2)]; }
        const cart = getCart();
        const it = cart.find(x => x.id === p.id && (x.size || '') === (size || ''));
        if (it) it.qty = Math.min(99, it.qty + qty); else cart.push({ id: p.id, qty, size: size || '' });
        saveCart(cart);
        toast('Đã thêm "' + esc(p.name) + '" vào giỏ hàng');
    }
    function toggleWish(id) {
        let w = getWish();
        const has = w.includes(id);
        w = has ? w.filter(x => x !== id) : w.concat(id);
        LS.set('sz_wish', w);
        updateHeader();
        toast(has ? 'Đã bỏ khỏi danh sách yêu thích' : 'Đã thêm vào danh sách yêu thích');
        return !has;
    }
    function updateHeader() {
        const t = totals();
        $('.js-cart-count').text(t.count);
        $('.js-cart-total').text(vnd(t.sub));
        $('.js-wish-count').text(getWish().length);
        $('.js-wish-btn').each(function () { $(this).toggleClass('active', getWish().includes(Number($(this).data('id')))); });
    }

    /* ---------- Mẫu HTML dùng chung ---------- */
    const imgStyle = p => `style="background-image:url('${p.img}')"`;
    const hoverIcons = p => `<ul class="product__item__pic__hover">
        <li><a href="#" class="js-wish-btn" data-id="${p.id}" title="Yêu thích"><i class="fa fa-heart"></i></a></li>
        <li><a href="shop-details.html?id=${p.id}" title="Xem chi tiết"><i class="fa fa-eye"></i></a></li>
        <li><a href="#" class="js-add" data-id="${p.id}" title="Thêm vào giỏ"><i class="fa fa-shopping-cart"></i></a></li></ul>`;

    function productItem(p) {
        return `<div class="col-lg-4 col-md-6 col-sm-6 product__col"><div class="product__item">
            <div class="product__item__pic" ${imgStyle(p)}>${p.oldPrice ? `<div class="product__badge">-${percent(p)}%</div>` : ''}${hoverIcons(p)}</div>
            <div class="product__item__text"><span class="product__item__cat">${catName(p.cat)}</span>
            <h6><a href="shop-details.html?id=${p.id}">${esc(p.name)}</a></h6>
            <h5>${priceHtml(p)}</h5>
            <p class="product__item__desc">${esc(p.desc)}</p>
            <a href="#" class="primary-btn product__item__btn js-add" data-id="${p.id}">THÊM VÀO GIỎ</a></div></div></div>`;
    }
    function featuredItem(p) {
        return `<div class="col-lg-3 col-md-4 col-sm-6 mix ${p.cat}"><div class="featured__item">
            <div class="featured__item__pic" ${imgStyle(p)}>${p.oldPrice ? `<div class="product__badge">-${percent(p)}%</div>` : ''}${hoverIcons(p).replace('product__item__pic__hover', 'featured__item__pic__hover')}</div>
            <div class="featured__item__text"><h6><a href="shop-details.html?id=${p.id}">${esc(p.name)}</a></h6><h5>${priceHtml(p)}</h5></div></div></div>`;
    }
    function discountItem(p) {
        return `<div class="col-lg-4"><div class="product__discount__item">
            <div class="product__discount__item__pic" ${imgStyle(p)}><div class="product__discount__percent">-${percent(p)}%</div>${hoverIcons(p)}</div>
            <div class="product__discount__item__text"><span>${catName(p.cat)}</span>
            <h5><a href="shop-details.html?id=${p.id}">${esc(p.name)}</a></h5>
            <div class="product__item__price">${priceHtml(p)}</div></div></div></div>`;
    }
    function latestSlides(list) {
        return chunk(list, 3).map(g => `<div class="latest-prdouct__slider__item">${g.map(p => `
            <a href="shop-details.html?id=${p.id}" class="latest-product__item">
                <div class="latest-product__item__pic"><img src="${p.img}" alt="${esc(p.name)}"></div>
                <div class="latest-product__item__text"><h6>${esc(p.name)}</h6><span>${vnd(p.price)}</span></div></a>`).join('')}</div>`).join('');
    }
    function blogItem(b, withBtn) {
        return `<div class="${withBtn ? 'col-lg-6 col-md-6 col-sm-6' : 'col-lg-4 col-md-4 col-sm-6'}"><div class="blog__item">
            <div class="blog__item__pic"><a href="blog-details.html?id=${b.id}"><img src="${b.img}" alt="${esc(b.title)}"></a></div>
            <div class="blog__item__text"><ul><li><i class="fa fa-calendar-o"></i> ${fmtDate(b.date)}</li><li><i class="fa fa-comment-o"></i> ${b.comments}</li></ul>
            <h5><a href="blog-details.html?id=${b.id}">${esc(b.title)}</a></h5><p>${esc(b.excerpt)}</p>
            ${withBtn ? `<a href="blog-details.html?id=${b.id}" class="blog__btn">ĐỌC TIẾP <span class="arrow_right"></span></a>` : ''}</div></div></div>`;
    }
    function qtyBox(val, extra) {
        return `<div class="quantity"><div class="pro-qty"><span class="dec qtybtn">-</span><input type="text" value="${val}" ${extra || ''}><span class="inc qtybtn">+</span></div></div>`;
    }
    function stars(avg) {
        let h = '';
        for (let i = 1; i <= 5; i++) h += `<i class="fa ${avg >= i ? 'fa-star' : avg >= i - 0.5 ? 'fa-star-half-o' : 'fa-star-o'}"></i>`;
        return h;
    }
    const newest = () => PRODUCTS.slice().sort((a, b) => b.id - a.id);

    /* ---------- Phân trang ---------- */
    function pagerHtml(cur, total) {
        if (total <= 1) return '';
        let h = '';
        if (cur > 1) h += `<a href="#" data-page="${cur - 1}"><i class="fa fa-long-arrow-left"></i></a>`;
        for (let i = 1; i <= total; i++) h += `<a href="#" data-page="${i}" class="${i === cur ? 'active' : ''}">${i}</a>`;
        if (cur < total) h += `<a href="#" data-page="${cur + 1}"><i class="fa fa-long-arrow-right"></i></a>`;
        return h;
    }

    /* =====================================================
       TRANG CHỦ
       ===================================================== */
    function initHome() {
        $('#categories-slider').html(CATEGORIES.map(c => {
            const p = PRODUCTS.find(x => x.cat === c.slug);
            return `<div class="col-lg-3"><div class="categories__item" style="background-image:url('${p.img}')">
                <h5><a href="shop-grid.html?cat=${c.slug}">${c.name}</a></h5></div></div>`;
        }).join(''));

        $('#featured-controls').html(`<li class="active" data-filter="*">Tất cả</li>` +
            CATEGORIES.map(c => `<li data-filter=".${c.slug}">${c.name}</li>`).join(''));
        $('#featured-list').html(PRODUCTS.filter(p => p.featured).map(featuredItem).join(''));

        const sale = PRODUCTS.filter(p => p.oldPrice);
        const pick = PRODUCTS.filter(p => p.featured).slice().reverse();
        $('#lp-new').html(latestSlides(newest().slice(0, 6)));
        $('#lp-sale').html(latestSlides(sale.slice(0, 6)));
        $('#lp-pick').html(latestSlides(pick.slice(0, 6)));

        $('#home-blog').html(POSTS.slice(0, 3).map(b => blogItem(b, false)).join(''));
    }

    /* =====================================================
       CỬA HÀNG (shop-grid)
       ===================================================== */
    function initShop() {
        const PER = 9;
        const state = {
            cat: param('cat') || '', q: (param('q') || '').trim(), color: '', brand: '',
            min: 0, max: 2000000, sort: 'default', page: 1, wish: param('wish') === '1', sale: param('sale') === '1'
        };

        // Sidebar: danh mục
        const counts = {}; PRODUCTS.forEach(p => counts[p.cat] = (counts[p.cat] || 0) + 1);
        $('#dept-list').html(`<li><a href="#" data-cat="">Tất cả sản phẩm (${PRODUCTS.length})</a></li>` +
            CATEGORIES.map(c => `<li><a href="#" data-cat="${c.slug}">${c.name} (${counts[c.slug]})</a></li>`).join(''));
        // Sidebar: màu
        $('#color-list').html(COLORS.map(c => `<div class="sidebar__item__color sidebar__item__color--${c.key}">
            <label for="c-${c.key}">${c.name}<input type="radio" name="color" id="c-${c.key}" value="${c.key}"></label></div>`).join(''));
        // Sidebar: thương hiệu
        $('#brand-list').html(BRANDS.map((b, i) => `<div class="sidebar__item__size">
            <label for="b-${i}">${b}<input type="radio" name="brand" id="b-${i}" value="${b}"></label></div>`).join(''));
        // Sidebar: sản phẩm mới
        $('#sidebar-latest').html(latestSlides(newest().slice(0, 6)));
        // Sale off
        const sale = PRODUCTS.filter(p => p.oldPrice);
        $('#sale-slider').html(sale.map(discountItem).join(''));

        // Thanh trượt giá
        const $range = $('.price-range');
        $range.slider({
            range: true, min: 0, max: 2000000, step: 50000, values: [0, 2000000],
            slide: (e, ui) => { $('#minamount').val(vnd(ui.values[0])); $('#maxamount').val(vnd(ui.values[1])); },
            change: (e, ui) => { state.min = ui.values[0]; state.max = ui.values[1]; state.page = 1; draw(); }
        });
        $('#minamount').val(vnd(0)); $('#maxamount').val(vnd(2000000));

        if (state.q) $('#shop-q').val(state.q);

        function filtered() {
            let list = PRODUCTS.filter(p => {
                if (state.cat && p.cat !== state.cat) return false;
                if (state.color && p.color !== state.color) return false;
                if (state.brand && p.brand !== state.brand) return false;
                if (state.sale && !p.oldPrice) return false;
                if (state.wish && !getWish().includes(p.id)) return false;
                if (p.price < state.min || p.price > state.max) return false;
                if (state.q) {
                    const hay = (p.name + ' ' + p.brand + ' ' + catName(p.cat)).toLowerCase();
                    if (!state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
                }
                return true;
            });
            if (state.sort === 'asc') list.sort((a, b) => a.price - b.price);
            else if (state.sort === 'desc') list.sort((a, b) => b.price - a.price);
            else if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
            else if (state.sort === 'new') list.sort((a, b) => b.id - a.id);
            return list;
        }

        function draw() {
            const list = filtered();
            const pages = Math.max(1, Math.ceil(list.length / PER));
            if (state.page > pages) state.page = pages;
            const slice = list.slice((state.page - 1) * PER, state.page * PER);
            $('#product-list').html(slice.length ? slice.map(productItem).join('') :
                `<div class="col-lg-12"><div class="empty-box"><i class="fa fa-search"></i><h5>Không tìm thấy sản phẩm phù hợp</h5><p>Hãy thử bỏ bớt bộ lọc hoặc đổi từ khóa tìm kiếm.</p></div></div>`);
            $('#found-count').text(list.length);
            $('#shop-pager').html(pagerHtml(state.page, pages));
            $('#dept-list a').removeClass('active').filter(function () { return $(this).data('cat') === state.cat; }).addClass('active');

            const chips = [];
            if (state.cat) chips.push(['cat', catName(state.cat)]);
            if (state.q) chips.push(['q', 'Từ khóa: ' + esc(state.q)]);
            if (state.color) chips.push(['color', 'Màu: ' + COLORS.find(c => c.key === state.color).name]);
            if (state.brand) chips.push(['brand', 'Thương hiệu: ' + state.brand]);
            if (state.sale) chips.push(['sale', 'Đang giảm giá']);
            if (state.wish) chips.push(['wish', 'Yêu thích']);
            if (state.min > 0 || state.max < 2000000) chips.push(['price', vnd(state.min) + ' - ' + vnd(state.max)]);
            $('#active-filters').html(chips.length ?
                chips.map(c => `<span class="chip" data-k="${c[0]}">${c[1]} <i class="fa fa-times"></i></span>`).join('') + `<a href="#" id="clear-filters" class="chip-clear">Xóa tất cả</a>` : '');
            updateHeader();
        }

        function clearKey(k) {
            if (k === 'cat') state.cat = '';
            if (k === 'q') { state.q = ''; $('#shop-q').val(''); }
            if (k === 'color') { state.color = ''; $('input[name=color]').prop('checked', false); }
            if (k === 'brand') { state.brand = ''; $('input[name=brand]').prop('checked', false); }
            if (k === 'sale') state.sale = false;
            if (k === 'wish') state.wish = false;
            if (k === 'price') { state.min = 0; state.max = 2000000; $range.slider('values', [0, 2000000]); $('#minamount').val(vnd(0)); $('#maxamount').val(vnd(2000000)); }
        }

        $('#dept-list').on('click', 'a', function (e) { e.preventDefault(); state.cat = $(this).data('cat'); state.page = 1; draw(); });
        $('input[name=color]').on('change', function () { state.color = this.value; state.page = 1; draw(); });
        $('input[name=brand]').on('change', function () { state.brand = this.value; state.page = 1; draw(); });
        $('#sort-select').on('change', function () { state.sort = this.value; state.page = 1; draw(); });
        $('#shop-search-form').on('submit', function (e) { e.preventDefault(); state.q = $('#shop-q').val().trim(); state.page = 1; draw(); });
        $('#shop-pager').on('click', 'a', function (e) {
            e.preventDefault(); state.page = Number($(this).data('page')); draw();
            $('html,body').animate({ scrollTop: $('.filter__item').offset().top - 120 }, 300);
        });
        $('#active-filters').on('click', '.chip', function () { clearKey($(this).data('k')); state.page = 1; draw(); });
        $('#active-filters').on('click', '#clear-filters', function (e) {
            e.preventDefault(); ['cat', 'q', 'color', 'brand', 'sale', 'wish', 'price'].forEach(clearKey); state.page = 1; draw();
        });
        $('.filter__option .js-view').on('click', function () {
            $('.filter__option .js-view').removeClass('active'); $(this).addClass('active');
            $('#product-list').toggleClass('list-view', $(this).data('view') === 'list');
        });
        draw();
    }

    /* =====================================================
       CHI TIẾT SẢN PHẨM
       ===================================================== */
    function initDetail() {
        const p = byId(param('id')) || PRODUCTS[0];
        document.title = p.name + ' | SPORTZONE';
        $('#bc-title').text(p.name); $('#bc-name').text(catName(p.cat));
        $('#bc-cat').attr('href', 'shop-grid.html?cat=' + p.cat).text(catName(p.cat));

        const imgs = p.images && p.images.length ? p.images : [p.img];
        $('#detail-big').attr({ src: imgs[0], alt: p.name });
        if (imgs.length > 1) {
            $('#detail-thumbs').html(imgs.map(i => `<img data-imgbigurl="${i}" src="${i}" alt="">`).join('')).show();
        } else { $('#detail-thumbs').remove(); }

        $('#detail-name').text(p.name);
        $('#detail-price').html(priceHtml(p) + (p.oldPrice ? ` <em class="detail-off">-${percent(p)}%</em>` : ''));
        $('#detail-desc').text(p.desc);
        $('#detail-brand').text(p.specs && p.specs['Thương hiệu'] ? p.specs['Thương hiệu'] : p.brand);
        $('#detail-cat').html(`<a href="shop-grid.html?cat=${p.cat}">${catName(p.cat)}</a>`);
        $('#detail-qty').html(qtyBox(1, 'id="detail-qty-input"'));
        $('#detail-ship').text('Miễn phí từ ' + vnd(SHOP.freeShipFrom));
        $('#detail-wish').attr('data-id', p.id).addClass('js-wish-btn');

        let size = '';
        if (p.sizes) {
            $('#detail-size-row').show();
            $('#detail-sizes').html(p.sizes.map(s => `<span class="size-opt" data-size="${s}">${s}</span>`).join(''));
            $('#detail-sizes').on('click', '.size-opt', function () {
                $('.size-opt').removeClass('active'); $(this).addClass('active'); size = $(this).data('size');
            });
        }
        $('#detail-add').on('click', function (e) {
            e.preventDefault();
            if (p.sizes && !size) { toast('Vui lòng chọn size trước khi thêm vào giỏ', 'err'); $('#detail-sizes').addClass('shake'); setTimeout(() => $('#detail-sizes').removeClass('shake'), 500); return; }
            addToCart(p.id, Math.max(1, parseInt($('#detail-qty-input').val(), 10) || 1), size);
        });

        $('#spec-table').html(Object.keys(p.specs || {}).map(k => `<tr><th>${k}</th><td>${esc(p.specs[k])}</td></tr>`).join(''));
        $('#tab-desc').text(p.desc + ' Sản phẩm được SPORTZONE bảo hành, hỗ trợ đổi size trong vòng 7 ngày nếu chưa qua sử dụng.');

        // Đánh giá
        const key = 'sz_reviews_' + p.id;
        let rating = 5;
        function drawReviews() {
            const list = LS.get(key, []);
            const avg = list.length ? list.reduce((s, r) => s + r.rating, 0) / list.length : 0;
            $('#detail-rating').html(list.length ? stars(avg) + ` <span>(${list.length} đánh giá)</span>` : '<span>Chưa có đánh giá</span>');
            $('#review-count').text(list.length);
            $('#review-list').html(list.length ? list.slice().reverse().map(r => `<div class="review__item">
                <div class="review__head"><b>${esc(r.name)}</b> <span class="review__stars">${stars(r.rating)}</span> <small>${r.date}</small></div>
                <p>${esc(r.text)}</p></div>`).join('') : '<p class="text-muted">Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ cảm nhận!</p>');
        }
        $('#rate-stars').html(stars(5).replace(/<i /g, '<i data-v="0" ')).on('click', 'i', function () {
            rating = $(this).index() + 1; $('#rate-stars').html(stars(rating)); $('#rate-stars i').each(function (i) { $(this).attr('data-v', i + 1); });
        });
        $('#review-form').on('submit', function (e) {
            e.preventDefault();
            const name = $('#rv-name').val().trim(), text = $('#rv-text').val().trim();
            if (!name || text.length < 5) { toast('Vui lòng nhập tên và nội dung đánh giá (ít nhất 5 ký tự)', 'err'); return; }
            const list = LS.get(key, []); list.push({ name, text, rating, date: new Date().toLocaleDateString('vi-VN') }); LS.set(key, list);
            this.reset(); drawReviews(); toast('Cảm ơn bạn đã đánh giá sản phẩm!');
        });
        drawReviews();

        // Sản phẩm liên quan
        let rel = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id);
        rel = rel.concat(PRODUCTS.filter(x => x.cat !== p.cat && x.id !== p.id)).slice(0, 4);
        $('#related-list').html(rel.map(x => `<div class="col-lg-3 col-md-4 col-sm-6"><div class="product__item">
            <div class="product__item__pic" ${imgStyle(x)}>${hoverIcons(x)}</div>
            <div class="product__item__text"><h6><a href="shop-details.html?id=${x.id}">${esc(x.name)}</a></h6><h5>${priceHtml(x)}</h5></div></div></div>`).join(''));
    }

    /* =====================================================
       GIỎ HÀNG
       ===================================================== */
    function initCart() {
        function draw() {
            const t = totals();
            if (!t.lines.length) {
                $('#cart-area').html(`<div class="empty-box"><i class="fa fa-shopping-bag"></i><h5>Giỏ hàng của bạn đang trống</h5><p>Hãy chọn vài món đồ thể thao yêu thích nhé.</p><a href="shop-grid.html" class="primary-btn">MUA SẮM NGAY</a></div>`);
                return;
            }
            $('#cart-body').html(t.lines.map(l => `<tr data-id="${l.id}" data-size="${l.size || ''}">
                <td class="shoping__cart__item"><img src="${l.p.img}" alt=""><h5><a href="shop-details.html?id=${l.p.id}">${esc(l.p.name)}</a>${l.size ? `<small>Size: ${l.size}</small>` : ''}</h5></td>
                <td class="shoping__cart__price">${vnd(l.p.price)}</td>
                <td class="shoping__cart__quantity">${qtyBox(l.qty)}</td>
                <td class="shoping__cart__total">${vnd(l.p.price * l.qty)}</td>
                <td class="shoping__cart__item__close"><span class="icon_close js-remove" title="Xóa"></span></td></tr>`).join(''));
            $('#sum-sub').text(vnd(t.sub));
            $('#sum-discount').text(t.discount ? '-' + vnd(t.discount) : vnd(0));
            $('#sum-ship').text(t.ship ? vnd(t.ship) : 'Miễn phí');
            $('#sum-total').text(vnd(t.total));
            const cp = COUPONS[getCoupon()];
            $('#coupon-note').html(cp ? `<span class="coupon-ok"><i class="fa fa-check"></i> ${getCoupon()}: ${cp.label} <a href="#" id="coupon-remove">Bỏ mã</a></span>` : '');
            const need = SHOP.freeShipFrom - t.sub;
            $('#ship-note').text(need > 0 && !(cp && cp.type === 'ship') ? `Mua thêm ${vnd(need)} để được miễn phí vận chuyển.` : 'Đơn hàng của bạn được miễn phí vận chuyển.');
        }
        function keyOf($tr) { return { id: Number($tr.data('id')), size: String($tr.data('size') || '') }; }
        function setQty($tr, q) {
            const k = keyOf($tr), cart = getCart();
            const it = cart.find(x => x.id === k.id && (x.size || '') === k.size);
            if (it) { it.qty = q; saveCart(cart); }
        }
        $('#cart-body').on('click', '.qtybtn', function () {
            const $tr = $(this).closest('tr'), $in = $tr.find('input');
            let v = parseInt($in.val(), 10) || 1; v = $(this).hasClass('inc') ? Math.min(99, v + 1) : Math.max(1, v - 1);
            $in.val(v); setQty($tr, v); draw();
        });
        $('#cart-body').on('change', 'input', function () {
            const v = Math.min(99, Math.max(1, parseInt($(this).val(), 10) || 1)); setQty($(this).closest('tr'), v); draw();
        });
        $('#cart-body').on('click', '.js-remove', function () {
            const k = keyOf($(this).closest('tr'));
            saveCart(getCart().filter(x => !(x.id === k.id && (x.size || '') === k.size)));
            toast('Đã xóa sản phẩm khỏi giỏ hàng'); draw();
        });
        $('#cart-update').on('click', function (e) { e.preventDefault(); draw(); toast('Đã cập nhật giỏ hàng'); });
        $('#cart-clear').on('click', function (e) {
            e.preventDefault(); if (!getCart().length) return;
            if (confirm('Xóa toàn bộ sản phẩm trong giỏ hàng?')) { saveCart([]); draw(); }
        });
        $('#coupon-form').on('submit', function (e) {
            e.preventDefault();
            const c = $('#coupon-input').val().trim().toUpperCase();
            if (!COUPONS[c]) { toast('Mã giảm giá không hợp lệ', 'err'); return; }
            LS.set('sz_coupon', c); $('#coupon-input').val(''); toast('Đã áp dụng mã ' + c); draw();
        });
        $(document).on('click', '#coupon-remove', function (e) { e.preventDefault(); LS.set('sz_coupon', ''); draw(); });
        draw();
    }

    /* =====================================================
       THANH TOÁN
       ===================================================== */
    function initCheckout() {
        const t0 = totals();
        const user = LS.get('sz_user', null);
        if (!t0.lines.length) {
            $('#checkout-area').html(`<div class="empty-box"><i class="fa fa-shopping-bag"></i><h5>Chưa có sản phẩm để thanh toán</h5><p>Giỏ hàng của bạn đang trống.</p><a href="shop-grid.html" class="primary-btn">VỀ CỬA HÀNG</a></div>`);
            return;
        }
        if (user) { $('#ck-name').val(user.name); $('#ck-email').val(user.email); $('#ck-account-box').hide(); }

        function drawOrder() {
            const t = totals();
            $('#order-lines').html(t.lines.map(l => `<li>${esc(l.p.name)}${l.size ? ' (' + l.size + ')' : ''} × ${l.qty} <span>${vnd(l.p.price * l.qty)}</span></li>`).join(''));
            $('#ck-sub').text(vnd(t.sub));
            $('#ck-discount-row').toggle(t.discount > 0); $('#ck-discount').text('-' + vnd(t.discount));
            $('#ck-ship').text(t.ship ? vnd(t.ship) : 'Miễn phí');
            $('#ck-total').text(vnd(t.total));
        }
        drawOrder();

        $('#ck-coupon-toggle').on('click', function (e) { e.preventDefault(); $('#ck-coupon-box').slideToggle(200); });
        $('#ck-coupon-apply').on('click', function (e) {
            e.preventDefault();
            const c = $('#ck-coupon').val().trim().toUpperCase();
            if (!COUPONS[c]) { toast('Mã giảm giá không hợp lệ', 'err'); return; }
            LS.set('sz_coupon', c); toast('Đã áp dụng mã ' + c); drawOrder();
        });
        $('#ck-create-account').on('change', function () { $('#ck-pass-box').slideToggle(200, () => { }); $('#ck-pass-box').toggleClass('open', this.checked); });

        const rules = {
            'ck-name': v => v.trim().length >= 2 || 'Vui lòng nhập họ và tên',
            'ck-phone': v => /^(0|\+84)\d{9,10}$/.test(v.replace(/\s/g, '')) || 'Số điện thoại không hợp lệ',
            'ck-email': v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Email không hợp lệ',
            'ck-city': v => v.trim().length >= 2 || 'Vui lòng nhập tỉnh / thành phố',
            'ck-district': v => v.trim().length >= 2 || 'Vui lòng nhập quận / huyện',
            'ck-address': v => v.trim().length >= 5 || 'Vui lòng nhập địa chỉ nhận hàng'
        };
        function validate() {
            let ok = true;
            Object.keys(rules).forEach(id => {
                const $f = $('#' + id), r = rules[id]($f.val());
                $f.siblings('.err-msg').remove(); $f.removeClass('is-invalid');
                if (r !== true) { ok = false; $f.addClass('is-invalid').after(`<div class="err-msg">${r}</div>`); }
            });
            if ($('#ck-create-account').is(':checked') && $('#ck-pass').val().length < 6) {
                ok = false; const $f = $('#ck-pass').addClass('is-invalid'); $f.siblings('.err-msg').remove(); $f.after('<div class="err-msg">Mật khẩu tối thiểu 6 ký tự</div>');
            }
            return ok;
        }
        $('#checkout-form').on('input', 'input', function () { $(this).removeClass('is-invalid').siblings('.err-msg').remove(); });
        $('#checkout-form').on('submit', function (e) {
            e.preventDefault();
            if (!validate()) { toast('Vui lòng kiểm tra lại thông tin giao hàng', 'err'); $('html,body').animate({ scrollTop: $('.is-invalid').first().offset().top - 140 }, 250); return; }
            const t = totals();
            const code = 'SZ' + Date.now().toString(36).toUpperCase();
            const pay = $('input[name=pay]:checked').parent().text().trim();
            const order = {
                code, date: new Date().toLocaleString('vi-VN'), pay, total: t.total,
                customer: { name: $('#ck-name').val().trim(), phone: $('#ck-phone').val().trim(), email: $('#ck-email').val().trim(), address: [$('#ck-address').val(), $('#ck-district').val(), $('#ck-city').val()].join(', '), note: $('#ck-note').val().trim() },
                items: t.lines.map(l => ({ id: l.id, name: l.p.name, size: l.size, qty: l.qty, price: l.p.price }))
            };
            const orders = LS.get('sz_orders', []); orders.push(order); LS.set('sz_orders', orders);
            if ($('#ck-create-account').is(':checked') && !LS.get('sz_user', null)) {
                const users = LS.get('sz_users', []);
                if (!users.some(u => u.email === order.customer.email)) {
                    users.push({ name: order.customer.name, email: order.customer.email, pass: $('#ck-pass').val() }); LS.set('sz_users', users);
                    LS.set('sz_user', { name: order.customer.name, email: order.customer.email });
                }
            }
            saveCart([]); LS.set('sz_coupon', '');
            $('#done-code').text(code); $('#done-total').text(vnd(order.total)); $('#done-name').text(order.customer.name);
            $('#orderDone').modal({ backdrop: 'static', keyboard: false });
        });
    }

    /* =====================================================
       BLOG
       ===================================================== */
    function blogSidebar() {
        const cats = {}; POSTS.forEach(b => cats[b.cat] = (cats[b.cat] || 0) + 1);
        $('#blog-cats').html(`<li><a href="blog.html">Tất cả (${POSTS.length})</a></li>` +
            Object.keys(cats).map(c => `<li><a href="blog.html?cat=${encodeURIComponent(c)}">${c} (${cats[c]})</a></li>`).join(''));
        $('#blog-recent').html(POSTS.slice(0, 3).map(b => `<a href="blog-details.html?id=${b.id}" class="blog__sidebar__recent__item">
            <div class="blog__sidebar__recent__item__pic"><img src="${b.img}" alt=""></div>
            <div class="blog__sidebar__recent__item__text"><h6>${esc(b.title)}</h6><span>${fmtDate(b.date)}</span></div></a>`).join(''));
        const tags = []; POSTS.forEach(b => b.tags.forEach(t => { if (!tags.includes(t)) tags.push(t); }));
        $('#blog-tags').html(tags.map(t => `<a href="blog.html?tag=${encodeURIComponent(t)}">${t}</a>`).join(''));
    }
    function initBlog() {
        blogSidebar();
        const cat = param('cat') || '', tag = param('tag') || '', q = (param('q') || '').trim().toLowerCase();
        let cur = 1; const PER = 4;
        $('#blog-q').val(param('q') || '');
        const list = POSTS.filter(b => (!cat || b.cat === cat) && (!tag || b.tags.includes(tag)) && (!q || (b.title + ' ' + b.excerpt).toLowerCase().includes(q)));
        $('#blog-filter-note').html(cat || tag || q ? `Đang lọc: <b>${esc(cat || tag || q)}</b> — ${list.length} bài viết. <a href="blog.html">Xem tất cả</a>` : '');
        function draw() {
            const pages = Math.max(1, Math.ceil(list.length / PER));
            const s = list.slice((cur - 1) * PER, cur * PER);
            $('#blog-list').html(s.length ? s.map(b => blogItem(b, true)).join('') : '<div class="col-lg-12"><div class="empty-box"><i class="fa fa-newspaper-o"></i><h5>Không có bài viết phù hợp</h5></div></div>');
            $('#blog-pager').html(pagerHtml(cur, pages));
        }
        $('#blog-pager').on('click', 'a', function (e) { e.preventDefault(); cur = Number($(this).data('page')); draw(); $('html,body').animate({ scrollTop: 250 }, 250); });
        draw();
    }
    function initBlogDetail() {
        blogSidebar();
        const b = POSTS.find(x => x.id === Number(param('id'))) || POSTS[0];
        document.title = b.title + ' | SPORTZONE';
        $('#bd-title').text(b.title);
        $('#bd-date').text(fmtDate(b.date)); $('#bd-comments').text(b.comments + ' bình luận');
        $('#bd-img').attr('src', b.img);
        $('#bd-body').html(b.body.map(t => t.startsWith('## ') ? `<h3>${esc(t.slice(3))}</h3>` : `<p>${esc(t)}</p>`).join(''));
        $('#bd-cat').text(b.cat); $('#bd-tags').text(b.tags.join(', '));
        const rel = POSTS.filter(x => x.id !== b.id).slice(0, 3);
        $('#bd-related').html(rel.map(x => blogItem(x, false)).join(''));
    }

    /* =====================================================
       LIÊN HỆ
       ===================================================== */
    function initContact() {
        $('#contact-form').on('submit', function (e) {
            e.preventDefault();
            const name = $('#ct-name').val().trim(), email = $('#ct-email').val().trim(), msg = $('#ct-msg').val().trim();
            let err = '';
            if (name.length < 2) err = 'Vui lòng nhập họ tên';
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) err = 'Email không hợp lệ';
            else if (msg.length < 10) err = 'Nội dung tin nhắn tối thiểu 10 ký tự';
            if (err) { toast(err, 'err'); return; }
            const list = LS.get('sz_messages', []); list.push({ name, email, msg, date: new Date().toLocaleString('vi-VN') }); LS.set('sz_messages', list);
            this.reset(); toast('Đã gửi tin nhắn! SPORTZONE sẽ phản hồi sớm nhất.');
        });
    }

    /* =====================================================
       ĐĂNG NHẬP / ĐĂNG KÝ
       ===================================================== */
    function initAuth() {
        function paintUser() {
            const u = LS.get('sz_user', null);
            $('.js-auth-label').text(u ? u.name : 'Đăng nhập');
        }
        function pane(name) { $('.auth-pane').hide(); $('#auth-' + name).show(); }
        $(document).on('click', '.js-auth', function (e) {
            e.preventDefault();
            const u = LS.get('sz_user', null);
            if (u) { $('#acc-name').text(u.name); $('#acc-email').text(u.email); $('#acc-orders').text(LS.get('sz_orders', []).filter(o => o.customer.email === u.email).length); pane('account'); }
            else pane('login');
            $('#authModal').modal('show');
        });
        $('.js-auth-switch').on('click', function (e) { e.preventDefault(); pane($(this).data('to')); });
        $('#login-form').on('submit', function (e) {
            e.preventDefault();
            const email = $('#lg-email').val().trim().toLowerCase(), pass = $('#lg-pass').val();
            const u = LS.get('sz_users', []).find(x => x.email.toLowerCase() === email && x.pass === pass);
            if (!u) { toast('Email hoặc mật khẩu không đúng', 'err'); return; }
            LS.set('sz_user', { name: u.name, email: u.email }); paintUser(); $('#authModal').modal('hide'); toast('Chào mừng ' + u.name + ' quay lại!');
        });
        $('#register-form').on('submit', function (e) {
            e.preventDefault();
            const name = $('#rg-name').val().trim(), email = $('#rg-email').val().trim(), pass = $('#rg-pass').val();
            if (name.length < 2) { toast('Vui lòng nhập họ tên', 'err'); return; }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast('Email không hợp lệ', 'err'); return; }
            if (pass.length < 6) { toast('Mật khẩu tối thiểu 6 ký tự', 'err'); return; }
            const users = LS.get('sz_users', []);
            if (users.some(x => x.email.toLowerCase() === email.toLowerCase())) { toast('Email này đã được đăng ký', 'err'); return; }
            users.push({ name, email, pass }); LS.set('sz_users', users); LS.set('sz_user', { name, email });
            paintUser(); $('#authModal').modal('hide'); this.reset(); toast('Đăng ký thành công! Xin chào ' + name);
        });
        $('#logout-btn').on('click', function () { LS.set('sz_user', null); paintUser(); $('#authModal').modal('hide'); toast('Đã đăng xuất'); });
        paintUser();
    }

    /* =====================================================
       THÀNH PHẦN CHUNG (header, tìm kiếm, bản tin...)
       ===================================================== */
    function initCommon() {
        // Danh mục ở menu "Tất cả danh mục" + select tìm kiếm
        $('.js-dept-menu').html(CATEGORIES.map(c => `<li><a href="shop-grid.html?cat=${c.slug}">${c.name}</a></li>`).join('') + `<li><a href="shop-grid.html?sale=1">Đang giảm giá</a></li>`);
        $('.js-hero-select').html('<option value="">Tất cả danh mục</option>' + CATEGORIES.map(c => `<option value="${c.slug}">${c.name}</option>`).join(''));
        const pc = param('cat'); if (pc) $('.js-hero-select').val(pc);
        if (param('q')) $('.js-hero-q').val(param('q'));

        // Thêm vào giỏ / yêu thích (ủy quyền sự kiện)
        $(document).on('click', '.js-add', function (e) {
            e.preventDefault();
            const p = byId($(this).data('id'));
            if (p && p.sizes) { location.href = 'shop-details.html?id=' + p.id; return; }  // cần chọn size
            addToCart(Number($(this).data('id')), 1);
        });
        $(document).on('click', '.js-wish-btn', function (e) {
            e.preventDefault(); toggleWish(Number($(this).data('id')));
        });

        // Bản tin
        $('.js-newsletter').on('submit', function (e) {
            e.preventDefault();
            const v = $(this).find('input').val().trim();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast('Vui lòng nhập email hợp lệ', 'err'); return; }
            const l = LS.get('sz_newsletter', []); if (!l.includes(v)) l.push(v); LS.set('sz_newsletter', l);
            this.reset(); toast('Đăng ký nhận tin thành công!');
        });
        // Ngôn ngữ (demo)
        $('.header__top__right__language ul a').on('click', function (e) { e.preventDefault(); if ($(this).data('lang') === 'en') toast('Phiên bản tiếng Anh đang được phát triển', 'err'); });
        // Mạng xã hội (demo)
        $('.js-social').on('click', function (e) { e.preventDefault(); });
        // Cuộn lên đầu trang
        $('<a href="#" id="to-top" title="Lên đầu trang"><i class="fa fa-angle-up"></i></a>').appendTo('body').on('click', function (e) { e.preventDefault(); $('html,body').animate({ scrollTop: 0 }, 300); });
        $(window).on('scroll', function () { $('#to-top').toggleClass('show', $(window).scrollTop() > 400); });
        initAuth();
        updateHeader();
    }

    /* =====================================================
       KHỞI TẠO GIAO DIỆN (plugin Organi)
       ===================================================== */
    function initUI() {
        $('.set-bg').each(function () { $(this).css('background-image', 'url(' + $(this).data('setbg') + ')'); });

        // Humberger menu (mobile)
        $('.humberger__open').on('click', function () {
            $('.humberger__menu__wrapper').addClass('show__humberger__menu__wrapper');
            $('.humberger__menu__overlay').addClass('active'); $('body').addClass('over_hid');
        });
        $('.humberger__menu__overlay').on('click', function () {
            $('.humberger__menu__wrapper').removeClass('show__humberger__menu__wrapper');
            $('.humberger__menu__overlay').removeClass('active'); $('body').removeClass('over_hid');
        });
        $('.mobile-menu').slicknav({ prependTo: '#mobile-menu-wrap', allowParentLinks: true });
        $('.hero__categories__all').on('click', function () { $('.hero__categories ul').slideToggle(400); });

        // Categories slider
        $('.categories__slider').owlCarousel({
            loop: false, margin: 0, items: 4, dots: false, nav: true,
            navText: ["<span class='fa fa-angle-left'><span/>", "<span class='fa fa-angle-right'><span/>"],
            smartSpeed: 800, autoplay: false,
            responsive: { 0: { items: 1 }, 480: { items: 2 }, 768: { items: 3 }, 992: { items: 4 } }
        });
        // Latest product slider
        $('.latest-product__slider').owlCarousel({
            loop: true, margin: 0, items: 1, dots: false, nav: true,
            navText: ["<span class='fa fa-angle-left'><span/>", "<span class='fa fa-angle-right'><span/>"],
            smartSpeed: 1000, autoplay: true, autoplayTimeout: 5000, autoplayHoverPause: true
        });
        // Sale off slider
        $('.product__discount__slider').owlCarousel({
            loop: true, margin: 0, items: 3, dots: true, smartSpeed: 1000, autoplay: true, autoplayHoverPause: true,
            responsive: { 320: { items: 1 }, 480: { items: 2 }, 768: { items: 2 }, 992: { items: 3 } }
        });
        // Gallery chi tiết
        $('.product__details__pic__slider').owlCarousel({ loop: false, margin: 20, items: 4, dots: true, smartSpeed: 800 });
        $('.product__details__pic__slider').on('click', 'img', function () {
            const u = $(this).data('imgbigurl'); if (u) $('.product__details__pic__item--large').attr('src', u);
        });
        // Select đẹp
        $('select.js-nice').niceSelect();
        // Lọc sản phẩm nổi bật (mixitup)
        $('.featured__controls li').on('click', function () { $('.featured__controls li').removeClass('active'); $(this).addClass('active'); });
        if ($('.featured__filter').length) { mixitup(document.querySelector('.featured__filter')); }
        // Ô số lượng: chỉ nhận số
        $(document).on('input', '.pro-qty input', function () { this.value = this.value.replace(/\D/g, '').slice(0, 2); });
        $(document).on('click', '.pro-qty .qtybtn', function () {
            if ($(this).closest('#cart-body').length) return;        // giỏ hàng tự xử lý
            const $in = $(this).parent().find('input'); let v = parseInt($in.val(), 10) || 1;
            v = $(this).hasClass('inc') ? Math.min(99, v + 1) : Math.max(1, v - 1); $in.val(v);
        });
    }

    /* ---------- Chạy ---------- */
    $(function () {
        initCommon();
        const map = { home: initHome, shop: initShop, detail: initDetail, cart: initCart, checkout: initCheckout, blog: initBlog, blogdetail: initBlogDetail, contact: initContact };
        if (map[page]) map[page]();
        initUI();
        updateHeader();
    });
    $(window).on('load', function () { $('.loader').fadeOut(); $('#preloder').delay(200).fadeOut('slow'); });

})(jQuery);
