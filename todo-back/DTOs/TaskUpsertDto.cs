using System;
using System.Collections.Generic;

namespace TodoApp.DTOs;

public class TaskUpsertDto
{
    public bool IsDone { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime? DueDate { get; set; }
    public bool IsFavorite { get; set; }
    public List<int> CategoryIds { get; set; } = new List<int>();
}
