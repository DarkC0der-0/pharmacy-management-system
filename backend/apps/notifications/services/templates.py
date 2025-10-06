"""
Template rendering service using Jinja2
"""
import logging
from jinja2 import Template, TemplateSyntaxError, UndefinedError

logger = logging.getLogger(__name__)


class TemplateRenderer:
    """
    Render email and SMS templates with Jinja2
    """
    
    def render_email(self, template, data):
        """
        Render email template
        
        Args:
            template: EmailTemplate instance
            data: Template data dict
            
        Returns:
            dict with rendered subject, html, and text
        """
        try:
            # Validate all required variables are present
            self._validate_variables(template.variables, data)
            
            # Render subject
            subject_template = Template(template.subject)
            subject = subject_template.render(**data)
            
            # Render HTML content
            html_template = Template(template.html_content)
            html = html_template.render(**data)
            
            # Render text content
            text_template = Template(template.text_content)
            text = text_template.render(**data)
            
            return {
                'subject': subject,
                'html': html,
                'text': text
            }
            
        except TemplateSyntaxError as e:
            logger.error(f"Template syntax error: {str(e)}", exc_info=True)
            raise ValueError(f"Template syntax error: {str(e)}")
        except UndefinedError as e:
            logger.error(f"Undefined variable in template: {str(e)}", exc_info=True)
            raise ValueError(f"Missing template variable: {str(e)}")
        except Exception as e:
            logger.error(f"Error rendering email template: {str(e)}", exc_info=True)
            raise
    
    def render_sms(self, template, data):
        """
        Render SMS template
        
        Args:
            template: SMSTemplate instance
            data: Template data dict
            
        Returns:
            Rendered SMS content string
        """
        try:
            # Validate variables
            self._validate_variables(template.variables, data)
            
            # Render content
            content_template = Template(template.content)
            content = content_template.render(**data)
            
            # Ensure under 160 characters
            if len(content) > 160:
                logger.warning(f"SMS content exceeds 160 characters: {len(content)}")
                content = content[:157] + '...'
            
            return content
            
        except Exception as e:
            logger.error(f"Error rendering SMS template: {str(e)}", exc_info=True)
            raise
    
    def preview(self, template_type, template_content, sample_data):
        """
        Generate template preview
        
        Args:
            template_type: 'email' or 'sms'
            template_content: Template content dict
            sample_data: Sample data for rendering
            
        Returns:
            Rendered preview
        """
        try:
            if template_type == 'email':
                subject_template = Template(template_content.get('subject', ''))
                html_template = Template(template_content.get('html_content', ''))
                text_template = Template(template_content.get('text_content', ''))
                
                return {
                    'subject': subject_template.render(**sample_data),
                    'html': html_template.render(**sample_data),
                    'text': text_template.render(**sample_data)
                }
            
            elif template_type == 'sms':
                content_template = Template(template_content.get('content', ''))
                content = content_template.render(**sample_data)
                
                return {
                    'content': content,
                    'length': len(content),
                    'valid': len(content) <= 160
                }
            
        except Exception as e:
            logger.error(f"Error generating preview: {str(e)}", exc_info=True)
            raise
    
    def _validate_variables(self, required_variables, data):
        """
        Validate that all required variables are present in data
        
        Args:
            required_variables: List of required variable names
            data: Data dict
            
        Raises:
            ValueError if any required variable is missing
        """
        missing = [var for var in required_variables if var not in data]
        
        if missing:
            raise ValueError(f"Missing required variables: {', '.join(missing)}")


# Singleton instance
template_renderer = TemplateRenderer()
