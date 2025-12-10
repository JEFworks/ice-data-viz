library(readxl)
library(tidyverse)
library(dplyr)
library(lubridate)

# Read both sheets, skipping first 6 rows
df1 <- readxl::read_excel('data/ICE Detentions_LESA-STU_FINAL Release_raw.xlsx', sheet=1, skip=6)
df2 <- readxl::read_excel('data/ICE Detentions_LESA-STU_FINAL Release_raw.xlsx', sheet=2, skip=6)

# Combine both sheets
df <- rbind(df1, df2)

# List of columns to summarize
columns_to_summarize <- c(
  'Entry Status',
  'Detention Facility',
  'Detention Release Reason',
  'Stay Release Reason',
  'Gender',
  'Marital Status',
  'Ethnicity',
  'Felon',
  'Book In Criminality',
  'Final Charge',
  'Departure Country',
  'Citizenship Country',
  'Final Program'
)

# Function to create summary for a given column
create_summary <- function(data, column_name) {
  # Check if column exists
  if (!column_name %in% names(data)) {
    warning(paste("Column", column_name, "not found in data. Skipping."))
    return(NULL)
  }
  
  summary <- data %>%
    mutate(month = as.Date(floor_date(`Book In Date Time`, unit = "month"))) %>%
    group_by(month, !!sym(column_name)) %>%
    summarise(count = n(), .groups = 'drop') %>%
    mutate(category = column_name) %>%
    rename(value = !!sym(column_name)) %>%
    select(category, month, value, count)
  
  return(summary)
}

# Create summaries for all specified columns
all_summaries <- list()

for (col in columns_to_summarize) {
  summary <- create_summary(df, col)
  if (!is.null(summary)) {
    all_summaries[[col]] <- summary
  }
}

# Combine all summaries into a single dataframe
df_summaries <- bind_rows(all_summaries)

# Reorder columns for better readability
df_summaries <- df_summaries %>%
  select(category, month, value, count) %>%
  arrange(category, month, value)

# Write to CSV
write.csv(df_summaries, 'df_summaries.csv', row.names = FALSE)

# Print summary
cat("Summary created successfully!\n")
cat("Total rows:", nrow(df_summaries), "\n")
cat("Categories:", length(unique(df_summaries$category)), "\n")
cat("Date range:", min(df_summaries$month), "to", max(df_summaries$month), "\n")
cat("\nFirst few rows:\n")
print(head(df_summaries, 20))

