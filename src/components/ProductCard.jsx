import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { discountPct } from '../data/products';
import { formatPrice } from '../utils/format';
import Icon from './Icon';
import Rating from './Rating';
import SmartImage from './SmartImage';

export default function ProductCard({ product, onAdd }) {
  const { addToCart, addToWishlist, removeFromWishlist, notify } = useStore();
  const [liked, setLiked] = useState(false);
  const off = discountPct(product);

  const handleWish = () => {
    if (liked) {
      removeFromWishlist(product.id);
      notify('Removed from your wishlist', 'info');
    } else {
      addToWishlist(product.id);
      notify('Saved to your wishlist');
    }
    setLiked(!liked);
  };

  const handleAdd = () => {
    if (onAdd) return onAdd(product);
    addToCart(product.id, { size: product.sizes?.[2] || product.sizes?.[0], color: product.colors?.[0] });
    notify(`Added ${product.brand} ${product.category === 'books' ? 'book' : 'item'} to your cart`);
    return undefined;
  };

  return (
    <article className="pcard">
      <div className={`pcard__media pcard__media--${product.category}`}>
        <Link to={`/product/${product.id}`} className="pcard__imglink" tabIndex={-1}>
          <SmartImage src={product.image} alt={product.name} label={product.name} />
        </Link>
        {off >= 10 && <span className="hangtag">{off}% off</span>}
        <button
          type="button"
          className={`pcard__wish ${liked ? 'is-active' : ''}`}
          onClick={handleWish}
          aria-label={liked ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={liked}
        >
          <Icon name="heart" size={18} fill={liked ? 'currentColor' : 'none'} />
        </button>
        {product.stock === 0 && <span className="pcard__soldout">Out of stock</span>}
      </div>
      <div className="pcard__body">
        <span className="pcard__brand">{product.brand}</span>
        <Link to={`/product/${product.id}`} className="pcard__name">{product.name}</Link>
        <Rating value={product.rating} count={product.reviews} />
        <div className="pcard__price">
          <strong>{formatPrice(product.price)}</strong>
          <span className="pcard__mrp">{formatPrice(product.mrp)}</span>
        </div>
        <button type="button" className="btn btn--add" onClick={handleAdd} disabled={product.stock === 0}>
          <Icon name="cart" size={16} /> {product.stock === 0 ? 'Out of stock' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
