"""
Image processing utilities
"""
import logging
from io import BytesIO
from PIL import Image
from .services.s3 import s3_manager

logger = logging.getLogger(__name__)


class ImageProcessor:
    """
    Process and optimize images
    """
    
    MAX_SIZE = (1920, 1920)
    THUMBNAIL_SIZE = (300, 300)
    QUALITY = 85
    
    def optimize_image(self, image_file, bucket_type, base_key):
        """
        Optimize image and upload to S3
        
        Args:
            image_file: Image file object
            bucket_type: S3 bucket type
            base_key: Base S3 key (without extension)
            
        Returns:
            dict: URLs for optimized image and thumbnail
        """
        try:
            # Open image
            img = Image.open(image_file)
            
            # Convert RGBA to RGB if necessary
            if img.mode in ('RGBA', 'LA', 'P'):
                background = Image.new('RGB', img.size, (255, 255, 255))
                if img.mode == 'P':
                    img = img.convert('RGBA')
                background.paste(img, mask=img.split()[-1] if img.mode in ('RGBA', 'LA') else None)
                img = background
            
            # Resize if necessary
            if img.size[0] > self.MAX_SIZE[0] or img.size[1] > self.MAX_SIZE[1]:
                img.thumbnail(self.MAX_SIZE, Image.Resampling.LANCZOS)
                logger.info(f"Image resized to {img.size}")
            
            # Save optimized image to BytesIO
            optimized_buffer = BytesIO()
            
            # Convert to WebP for better compression
            img.save(optimized_buffer, format='WEBP', quality=self.QUALITY, optimize=True)
            optimized_buffer.seek(0)
            
            # Upload optimized image
            optimized_key = f"{base_key}.webp"
            result = s3_manager.upload_file(
                optimized_buffer,
                bucket_type,
                optimized_key,
                content_type='image/webp',
                metadata={'optimized': 'true', 'quality': str(self.QUALITY)}
            )
            
            # Generate thumbnail
            thumbnail_result = self.generate_thumbnail(img, bucket_type, base_key)
            
            return {
                'optimized': {
                    'key': optimized_key,
                    's3_url': result['s3_url'],
                    'cdn_url': result.get('cdn_url'),
                    'size': img.size
                },
                'thumbnail': thumbnail_result
            }
            
        except Exception as e:
            logger.error(f"Error optimizing image: {str(e)}", exc_info=True)
            raise
    
    def generate_thumbnail(self, img, bucket_type, base_key, size=None):
        """
        Generate thumbnail from image
        
        Args:
            img: PIL Image object
            bucket_type: S3 bucket type
            base_key: Base S3 key
            size: Thumbnail size tuple (default: THUMBNAIL_SIZE)
            
        Returns:
            dict: Thumbnail URLs
        """
        try:
            if size is None:
                size = self.THUMBNAIL_SIZE
            
            # Create thumbnail
            thumb = img.copy()
            thumb.thumbnail(size, Image.Resampling.LANCZOS)
            
            # Save thumbnail
            thumb_buffer = BytesIO()
            thumb.save(thumb_buffer, format='WEBP', quality=self.QUALITY, optimize=True)
            thumb_buffer.seek(0)
            
            # Upload thumbnail
            thumb_key = f"{base_key}_thumb.webp"
            result = s3_manager.upload_file(
                thumb_buffer,
                bucket_type,
                thumb_key,
                content_type='image/webp',
                metadata={'thumbnail': 'true', 'size': f"{size[0]}x{size[1]}"}
            )
            
            return {
                'key': thumb_key,
                's3_url': result['s3_url'],
                'cdn_url': result.get('cdn_url'),
                'size': thumb.size
            }
            
        except Exception as e:
            logger.error(f"Error generating thumbnail: {str(e)}", exc_info=True)
            raise
    
    def get_image_info(self, image_file):
        """
        Get image information
        
        Args:
            image_file: Image file object
            
        Returns:
            dict: Image information
        """
        try:
            img = Image.open(image_file)
            
            return {
                'format': img.format,
                'mode': img.mode,
                'size': img.size,
                'width': img.size[0],
                'height': img.size[1],
                'has_transparency': img.mode in ('RGBA', 'LA', 'P')
            }
            
        except Exception as e:
            logger.error(f"Error getting image info: {str(e)}", exc_info=True)
            raise


# Singleton instance
image_processor = ImageProcessor()
