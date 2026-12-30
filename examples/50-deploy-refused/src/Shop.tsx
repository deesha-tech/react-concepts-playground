import { useState, type FormEvent } from 'react';
import { createBrowserRouter, Link, Outlet, useNavigate, useParams } from 'react-router';
import { findProduct, inr, listProducts } from './catalogue';
import { cart, useCart } from './cart';
import { useRegression } from './release';

// A small storefront. The Playwright journey in e2e/journey.spec.ts walks it end to end.
export const router = createBrowserRouter([
  {
    path: '/',
    Component: ShopLayout,
    HydrateFallback: () => null,
    children: [
      { index: true, Component: Home },
      { path: 'products/:slug', Component: ProductPage },
      { path: 'cart', Component: CartPage },
      { path: 'checkout', Component: CheckoutPage },
      { path: 'order', Component: OrderPage },
    ],
  },
]);

function ShopLayout() {
  const lines = useCart();
  return (
    <div className="shop" data-testid="shop">
      <nav className="shop-nav" aria-label="Shop">
        <Link to="/" className="shop-brand">ShopCentral</Link>
        <Link to="/cart" className="shop-cart">Cart ({lines.length})</Link>
      </nav>
      <div className="shop-page"><Outlet /></div>
    </div>
  );
}

function Home() {
  useRegression();                                            // re-read the products when the switch flips
  return (
    <ul className="tiles">
      {listProducts().map((p) => (
        <li key={p.id}><Link to={`/products/${p.slug}`}><b>{p.title}</b><span>{inr.format(p.price)}</span></Link></li>
      ))}
    </ul>
  );
}

function ProductPage() {
  useRegression();
  const product = findProduct(useParams().slug ?? '');
  if (!product) return <p>No such product.</p>;
  return (
    <article className="product">
      <h2>{product.title}</h2>
      <p>{product.blurb}</p>
      <p className="product-price">{inr.format(product.price)}</p>
      {/* Reads inStock. In the broken release the API sends `available`, so this is always disabled. */}
      <button className="btn btn-primary btn-add" disabled={!product.inStock} onClick={() => cart.add(product)}>Add to cart</button>
    </article>
  );
}

function CartPage() {
  const lines = useCart();
  const navigate = useNavigate();
  const total = lines.reduce((s, p) => s + p.price, 0);
  if (lines.length === 0) return <p>Your cart is empty. <Link to="/">Keep shopping</Link></p>;
  return (
    <div>
      <h2>Your cart</h2>
      <ul className="lines">{lines.map((p, i) => <li key={i}><span>{p.title}</span><span>{inr.format(p.price)}</span></li>)}</ul>
      <p className="lines-total">Total {inr.format(total)}</p>
      <button className="btn btn-primary" onClick={() => navigate('/checkout')}>Checkout</button>
    </div>
  );
}

function CheckoutPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (!data.get('name') || !data.get('email') || !/^\d{6}$/.test(String(data.get('pincode')))) { setError('Fill in every field.'); return; }
    cart.clear();
    navigate('/order');
  };
  return (
    <form className="form" onSubmit={submit}>
      <h2>Delivery details</h2>
      <label className="field"><span>Full name</span><input name="name" autoComplete="name" /></label>
      <label className="field"><span>Email</span><input name="email" type="email" autoComplete="email" /></label>
      <label className="field"><span>PIN code</span><input name="pincode" inputMode="numeric" autoComplete="postal-code" /></label>
      {error && <p className="tag-bad" role="alert">{error}</p>}
      <button className="btn btn-primary">Place order</button>
    </form>
  );
}

function OrderPage() {
  return (
    <div>
      <h2>Order confirmed</h2>
      <p>Thank you. We'll email you when it ships.</p>
      <Link to="/">Back to the shop</Link>
    </div>
  );
}
