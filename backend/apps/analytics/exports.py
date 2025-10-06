"""
Export functionality for analytics
"""
import logging
import pandas as pd
from io import BytesIO
from django.conf import settings

logger = logging.getLogger(__name__)


def export_to_csv(data, filename):
    """
    Export data to CSV
    
    Args:
        data: DataFrame or list of dicts
        filename: Output filename
        
    Returns:
        BytesIO buffer with CSV data
    """
    try:
        if isinstance(data, list):
            df = pd.DataFrame(data)
        else:
            df = data
        
        buffer = BytesIO()
        df.to_csv(buffer, index=False)
        buffer.seek(0)
        
        return buffer
        
    except Exception as e:
        logger.error(f"Error exporting to CSV: {str(e)}", exc_info=True)
        raise


def export_to_excel(data, filename, sheets=None):
    """
    Export data to Excel with multiple sheets
    
    Args:
        data: DataFrame or dict of DataFrames
        filename: Output filename
        sheets: Optional sheet names
        
    Returns:
        BytesIO buffer with Excel data
    """
    try:
        buffer = BytesIO()
        
        with pd.ExcelWriter(buffer, engine='openpyxl') as writer:
            if isinstance(data, dict):
                for sheet_name, sheet_data in data.items():
                    if isinstance(sheet_data, list):
                        df = pd.DataFrame(sheet_data)
                    else:
                        df = sheet_data
                    df.to_excel(writer, sheet_name=sheet_name, index=False)
            else:
                if isinstance(data, list):
                    df = pd.DataFrame(data)
                else:
                    df = data
                df.to_excel(writer, sheet_name='Data', index=False)
        
        buffer.seek(0)
        return buffer
        
    except Exception as e:
        logger.error(f"Error exporting to Excel: {str(e)}", exc_info=True)
        raise


def export_to_pdf(report_data, template='default'):
    """
    Export report to PDF
    
    Args:
        report_data: Report data dict
        template: Template name
        
    Returns:
        BytesIO buffer with PDF data
    """
    try:
        from reportlab.lib.pagesizes import letter, A4
        from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.lib import colors
        
        buffer = BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        elements = []
        styles = getSampleStyleSheet()
        
        # Title
        title = Paragraph(report_data.get('title', 'Analytics Report'), styles['Title'])
        elements.append(title)
        elements.append(Spacer(1, 12))
        
        # Summary
        if 'summary' in report_data:
            summary = Paragraph(report_data['summary'], styles['Normal'])
            elements.append(summary)
            elements.append(Spacer(1, 12))
        
        # Data table
        if 'data' in report_data:
            data = report_data['data']
            if isinstance(data, list) and len(data) > 0:
                # Create table
                table_data = [list(data[0].keys())]  # Header
                for row in data[:50]:  # Limit to 50 rows
                    table_data.append(list(row.values()))
                
                table = Table(table_data)
                table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                    ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                    ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                    ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                    ('FONTSIZE', (0, 0), (-1, 0), 10),
                    ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                    ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                    ('GRID', (0, 0), (-1, -1), 1, colors.black)
                ]))
                
                elements.append(table)
        
        doc.build(elements)
        buffer.seek(0)
        
        return buffer
        
    except Exception as e:
        logger.error(f"Error exporting to PDF: {str(e)}", exc_info=True)
        raise
