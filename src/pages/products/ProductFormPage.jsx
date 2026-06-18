import PageHeader from '../../components/common/PageHeader.jsx';
import ProductForm from '../../components/forms/ProductForm.jsx';
import { createProduct, fetchProducts, updateProduct } from '../../store/slices/productsSlice.js';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, status } = useSelector((state) => state.products);
  const product = items.find((item) => item.id === id);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchProducts());
  }, [dispatch, status]);

  async function handleSubmit(values) {
    const payload = {
      ...values,
      id: id || crypto.randomUUID(),
      variants: values.variants || [],
      createdAt: product?.createdAt || new Date().toISOString()
    };
    await dispatch(id ? updateProduct(payload) : createProduct(payload)).unwrap();
    navigate('/products');
  }

  return (
    <>
      <PageHeader title={id ? 'Edit Product' : 'Add Product'} subtitle="Maintain barcode, product details, pricing, and GST." />
      {(!id || product) && <ProductForm initialValues={product} onSubmit={handleSubmit} />}
    </>
  );
}
