using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TodoApp.Models;

public class Category
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(7)]
    public string Color { get; set; } = string.Empty;

    [ForeignKey(nameof(User))]
    public int UserId { get; set; }
    public User? User { get; set; }

    // Many-to-many navigation (join table configured in DbContext later)
    public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
}
