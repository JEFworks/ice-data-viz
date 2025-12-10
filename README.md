Vibe coded with <a href="https://cursor.com/">Cursor AI </a>.

Prompts:

1. 
```
Build on the following R code:

"library(readxl)
df1 <- readxl::read_excel('data/ICE Detentions_LESA-STU_FINAL Release_raw.xlsx', sheet=1, skip=6)
head(df1)
df2 <- readxl::read_excel('data/ICE Detentions_LESA-STU_FINAL Release_raw.xlsx', sheet=2, skip=6)
df <- rbind(df1, df2)
head(df)

library(tidyverse)
library(dplyr)

df_summary <- df %>% 
  mutate(month = as.Date(floor_date(`Book In Date Time`, unit = "month"))) %>%
  group_by(month, `Entry Status`) %>%
  summarise(count = n(), .groups = 'drop')
head(df_summary)

library(ggplot2)
p <- ggplot(df_summary, aes(x = month, y = count, group = `Entry Status`, color = `Entry Status`)) +
  geom_line(lwd=1.5) +
  geom_point(size=3) +
  scale_x_date(date_breaks = "1 month", date_labels = "%b %Y", limits=as.Date(c('2023-01-01','2025-9-01'))) +
  theme_bw(base_size = 13) +
  theme(
    plot.title = element_text(size = 18, lineheight = 1.9, vjust = 3),
    axis.title = element_text(size = 13),
    axis.text = element_text(size = 10),
    plot.subtitle = element_text(size = 13, lineheight = 0.9),
    plot.caption = element_text(size = 8, vjust = -10, hjust = 0),
    legend.position = "none",
    axis.text.x = element_text(angle = 45, hjust = 1),
    plot.margin = margin(t = 30, r = 20, b = 90, l = 20)
  )
p"

to read the excel file in the data folder. Create a `df_summary` to count the monthly number for different `Entry Status` as well as for the following columns: 'Detention Facility',  'Detention Release Reason', 'Stay Release Reason', 'Gender', 'Marital Status', 'Ethnicity', Entry Status', 'Felon', 'Book In Criminality', 'Final Charge', 'Departure Country', 'Citizenship Country', 'Final Program'

Write the output into a single machine readable csv file called 'df_summaries.csv'
```

2. 
```
Create a Javascript web app in this directory. It should read the data in this `df_summaries.csv` file. The web app will have a drop down box with all the categories (ex. "Book In Criminality"). Depending on the chosen category, it will have a set of checkboxes for each unique value corresponding to that category (ex. "3 Other Immigration Violator", "2 Pending Criminal Charges", "1 Convicted Criminal"). A Vega visualization of a line plot will be rendered to visualize the x axis as the month and the y axis is the count corresponding to that value for that category. There is a different line of a different color for each checked value. The y-axis will change depending on the range of counts for the checked value. 
```

3. 
```
Make the app resize automatically to fit on one page. Have a two column layout where the left column has the category and value selections and the right column is the data visualization. For the data visualization, enable zooming. If the user hovers over a line, the tooltip should show the data for that point. 
```

4.
```
In the "right-column", add a new div called "description" that describe this dataset as the the most recent release of data covers ICE enforcement actions through mid October 2025 from https://deportationdata.org/data/ice.html Provide a brief explanation of how the data was parsed and what is being visualized.
```

Minor manual tweaks for the description. 

Total number of tokens used: ~740k  
Total approximate cost: 27 cents
