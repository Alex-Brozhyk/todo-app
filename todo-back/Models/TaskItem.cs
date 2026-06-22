using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TodoApp.Models;

// Class is named TaskItem (not "Task") to avoid clashing with System.Threading.Tasks.Task,
// but it maps to the "Tasks" table.
[Table("Tasks")]
public class TaskItem
{
    public int Id { get; set; }

    [Required]
    [MaxLength(255)]
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsDone { get; set; } = false;

    public bool IsFavorite { get; set; } = false;

    // Stored strictly in UTC
    public DateTime? DueDate { get; set; }

    [ForeignKey(nameof(User))]
    public int UserId { get; set; }
    public User? User { get; set; }

    // Many-to-many navigation (join table configured in DbContext later)
    public ICollection<Category> Categories { get; set; } = new List<Category>();
}
